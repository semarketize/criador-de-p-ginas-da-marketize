import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { rateLimit, clientIp } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function maskName(input: string | null | undefined): string {
  if (!input) return "Anónimo";
  const trimmed = String(input).trim();
  if (!trimmed) return "Anónimo";
  if (trimmed.includes("@")) {
    const [u] = trimmed.split("@");
    return (u[0] || "?").toUpperCase() + "***";
  }
  const parts = trimmed.split(/\s+/);
  const first = parts[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  return `${first} ${last ? last[0] + "." : ""}`.trim();
}

function pickContact(data: Record<string, unknown>): { id: string; name: string } | null {
  const email = (data.email || data.Email || data.mail) as string | undefined;
  const phone = (data.phone || data.telefone || data.tel || data.telemovel) as string | undefined;
  const name = (data.name || data.nome || data.fullname || data.full_name) as string | undefined;
  const id = (email || phone || "").toString().toLowerCase().trim();
  if (!id) return null;
  return { id, name: maskName(name || email || "") };
}

function percentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return json({ error: "Missing bearer key" }, 401);
    const apiKey = auth.slice(7).trim();
    if (!apiKey) return json({ error: "Empty key" }, 401);

    const keyHash = await sha256Hex(apiKey);

    // Validate key BEFORE using service role for resource access
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: keyRow, error: keyErr } = await supabase
      .from("external_api_keys")
      .select("id, user_id, scopes, revoked_at")
      .eq("key_hash", keyHash)
      .is("revoked_at", null)
      .maybeSingle();

    if (keyErr || !keyRow) return json({ error: "Invalid or revoked key" }, 401);

    // 🔒 SEGURANÇA [VULN-6]: rate-limit por chave (60/min) e por IP (120/min)
    if (!rateLimit(`appctx:key:${keyRow.id}`, 60, 60_000)) return json({ error: "Rate limit" }, 429);
    if (!rateLimit(`appctx:ip:${clientIp(req)}`, 120, 60_000)) return json({ error: "Rate limit" }, 429);

    // Touch last_used_at (best-effort)
    supabase.from("external_api_keys").update({ last_used_at: new Date().toISOString() })
      .eq("id", keyRow.id).then(() => {});

    // Params
    let params: Record<string, unknown> = {};
    if (req.method === "POST") {
      try { params = await req.json(); } catch { params = {}; }
    }
    const url = new URL(req.url);
    url.searchParams.forEach((v, k) => { if (!(k in params)) params[k] = v; });

    const window_days = Math.min(365, Math.max(1, Number(params.window_days) || 365));
    const max_customers = Math.max(1, Number(params.max_customers) || 5000);
    const max_activities = Math.max(1, Number(params.max_activities) || 20000);
    const top_products = Math.min(50, Math.max(1, Number(params.top_products) || 20));

    const userId = keyRow.user_id;
    const since = new Date(Date.now() - window_days * 86400_000).toISOString();

    // Fetch user's pages
    const { data: pages = [] } = await supabase
      .from("pages")
      .select("id, title, slug, status, published_at, created_at")
      .eq("user_id", userId);

    const pageIds = (pages || []).map((p: any) => p.id);

    // Page views in window
    const { data: views = [] } = pageIds.length
      ? await supabase
          .from("page_views")
          .select("id, page_id, created_at, referrer, country")
          .in("page_id", pageIds)
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(max_activities)
      : { data: [] as any[] };

    // Form submissions in window
    const { data: subs = [] } = pageIds.length
      ? await supabase
          .from("form_submissions")
          .select("id, page_id, created_at, data, referrer")
          .in("page_id", pageIds)
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(max_activities)
      : { data: [] as any[] };

    // ---- Customers (aggregate submissions by contact) ----
    const customersMap = new Map<string, {
      external_id: string; display_name: string;
      first_seen_at: string; last_seen_at: string;
      lifetime_value: number; interactions_count: number;
      pages: Set<string>;
    }>();

    for (const s of subs as any[]) {
      const data = (s.data || {}) as Record<string, unknown>;
      const contact = pickContact(data);
      if (!contact) continue;
      const key = await sha256Hex(contact.id);
      const existing = customersMap.get(key);
      const ts = s.created_at;
      if (existing) {
        existing.interactions_count += 1;
        existing.lifetime_value += 1; // 1 lead = 1 conversion unit
        if (ts < existing.first_seen_at) existing.first_seen_at = ts;
        if (ts > existing.last_seen_at) existing.last_seen_at = ts;
        existing.pages.add(s.page_id);
      } else {
        customersMap.set(key, {
          external_id: key.slice(0, 16),
          display_name: contact.name,
          first_seen_at: ts,
          last_seen_at: ts,
          lifetime_value: 1,
          interactions_count: 1,
          pages: new Set([s.page_id]),
        });
      }
    }

    const allCustomers = Array.from(customersMap.values());
    const ltvValues = allCustomers.map((c) => c.lifetime_value);
    const p90 = percentile(ltvValues, 90);

    const customers = allCustomers
      .sort((a, b) => b.lifetime_value - a.lifetime_value)
      .slice(0, max_customers)
      .map((c) => {
        const tags: string[] = [];
        if (c.lifetime_value > p90 && p90 > 0) tags.push("vip");
        if (c.interactions_count >= 3) tags.push("recorrente");
        return {
          external_id: c.external_id,
          display_name: c.display_name,
          first_seen_at: c.first_seen_at,
          last_seen_at: c.last_seen_at,
          lifetime_value: c.lifetime_value,
          interactions_count: c.interactions_count,
          tags,
          status: "active",
        };
      });

    // ---- Recent activity (views + submissions) ----
    const activities: any[] = [];
    for (const s of subs as any[]) {
      activities.push({
        activity_type: "booking",
        occurred_at: s.created_at,
        value: 1,
        dedupe_id: `agendatize:booking:${s.id}`,
        payload: { page_id: s.page_id, referrer: s.referrer || null },
      });
    }
    for (const v of views as any[]) {
      activities.push({
        activity_type: "view",
        occurred_at: v.created_at,
        value: 0,
        dedupe_id: `agendatize:view:${v.id}`,
        payload: { page_id: v.page_id, referrer: v.referrer || null, country: v.country || null },
      });
    }
    activities.sort((a, b) => (a.occurred_at < b.occurred_at ? 1 : -1));
    const recent_activity = activities.slice(0, max_activities);

    // ---- Products (pages) ----
    const viewsByPage = new Map<string, number>();
    const subsByPage = new Map<string, { count: number; buyers: Set<string>; last: string }>();
    for (const v of views as any[]) viewsByPage.set(v.page_id, (viewsByPage.get(v.page_id) || 0) + 1);
    for (const s of subs as any[]) {
      const cur = subsByPage.get(s.page_id) || { count: 0, buyers: new Set<string>(), last: s.created_at };
      cur.count += 1;
      const c = pickContact((s.data || {}) as any);
      if (c) cur.buyers.add(c.id);
      if (s.created_at > cur.last) cur.last = s.created_at;
      subsByPage.set(s.page_id, cur);
    }

    const allProducts = (pages || []).map((p: any) => {
      const sub = subsByPage.get(p.id);
      return {
        external_id: p.id,
        name: p.title || p.slug,
        orders_count: sub?.count || 0,
        revenue: sub?.count || 0,
        unique_buyers: sub?.buyers.size || 0,
        last_order_at: sub?.last || null,
        views: viewsByPage.get(p.id) || 0,
        status: p.status,
      };
    });

    allProducts.sort((a, b) => b.revenue - a.revenue || b.views - a.views);
    const top = allProducts.slice(0, top_products);
    const rest = allProducts.slice(top_products);
    const products = [...top];
    if (rest.length) {
      products.push({
        external_id: "other",
        name: `Outras (${rest.length})`,
        orders_count: rest.reduce((a, p) => a + p.orders_count, 0),
        revenue: rest.reduce((a, p) => a + p.revenue, 0),
        unique_buyers: rest.reduce((a, p) => a + p.unique_buyers, 0),
        last_order_at: null,
        views: rest.reduce((a, p) => a + p.views, 0),
        status: null,
        is_other: true,
      } as any);
    }

    // ---- Summary ----
    const publishedPages = (pages || []).filter((p: any) => p.status === "published");
    const totalSubs = (subs as any[]).length;
    const totalViews = (views as any[]).length;
    const summary = {
      servicos_active: publishedPages.length,
      agendamentos_in_window: totalSubs,
      agendamentos_concluidos: totalSubs,
      agendamentos_cancelados: 0,
      no_show_count: 0,
      gmv: totalSubs,
      avg_ticket: totalSubs ? 1 : 0,
      unique_customers: customersMap.size,
      active_cupons: 0,
      occupancy_rate: totalViews > 0 ? Math.min(1, totalSubs / totalViews) : 0,
      total_views: totalViews,
      conversion_rate: totalViews > 0 ? totalSubs / totalViews : 0,
    };

    return json({
      app: "agendatize",
      window_days,
      generated_at: new Date().toISOString(),
      summary,
      customers,
      recent_activity,
      products,
    });
  } catch (e) {
    console.error("app-context error", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
