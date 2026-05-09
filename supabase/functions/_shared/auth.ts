// 🔒 SEGURANÇA: helper partilhado para validar JWT de utilizador autenticado
// em Edge Functions com `verify_jwt = false`. Previne A2 (auth removida)
// e mitiga VULN-1 (AI credit burn por endpoints públicos não autenticados).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export interface AuthResult {
  user: { id: string; email?: string };
}

/**
 * Valida o header Authorization e devolve o utilizador.
 * Devolve `null` se falhar — chamador deve responder 401.
 */
export async function requireUser(req: Request): Promise<AuthResult | null> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;
    return { user: { id: data.user.id, email: data.user.email } };
  } catch {
    return null;
  }
}

/**
 * Limite simples de tamanho de body. Devolve `true` se exceder.
 * Mitiga VULN-4 (DoS por payload gigante).
 */
export function bodyTooLarge(req: Request, maxBytes: number): boolean {
  const len = Number(req.headers.get("content-length") || "0");
  return len > 0 && len > maxBytes;
}

/**
 * Rate limiter em memória (por instância de edge function) — fallback rápido.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count += 1;
  return true;
}

/**
 * Rate limiter persistente (DB) com bloqueios progressivos:
 *   1ª violação → bloqueia 60s, 2ª → 120s, 3ª → 240s … até 1h.
 * Violações decaem após 1h sem incidentes.
 *
 * Devolve `{ allowed, retryAfter, blocked }`. Em caso de erro de DB,
 * fail-open (allowed=true) para não bloquear utilizadores legítimos —
 * o limite em memória continua a proteger.
 */
let _adminClient: ReturnType<typeof createClient> | null = null;
function adminClient() {
  if (_adminClient) return _adminClient;
  _adminClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return _adminClient;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfter: number;
  blocked: boolean;
}

export async function dbRateLimit(
  userId: string,
  bucket: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  try {
    const { data, error } = await adminClient().rpc("check_and_increment_rate_limit", {
      _user_id: userId,
      _bucket: bucket,
      _limit: limit,
      _window_seconds: windowSeconds,
    });
    if (error || !data || !Array.isArray(data) || data.length === 0) {
      console.error("dbRateLimit error:", error);
      return { allowed: true, retryAfter: 0, blocked: false };
    }
    const row = data[0] as { allowed: boolean; retry_after_seconds: number; blocked: boolean };
    return {
      allowed: !!row.allowed,
      retryAfter: row.retry_after_seconds ?? 0,
      blocked: !!row.blocked,
    };
  } catch (e) {
    console.error("dbRateLimit exception:", e);
    return { allowed: true, retryAfter: 0, blocked: false };
  }
}

/** Resposta 429 standard com Retry-After. */
export function tooManyRequests(retryAfter: number, corsHeaders: Record<string, string>) {
  const secs = Math.max(1, Math.ceil(retryAfter));
  const msg = retryAfter >= 60
    ? `Demasiados pedidos. Tente novamente em ${Math.ceil(secs / 60)} min.`
    : `Demasiados pedidos. Tente novamente em ${secs}s.`;
  return new Response(JSON.stringify({ error: msg, retry_after: secs }), {
    status: 429,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Retry-After": String(secs),
    },
  });
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
