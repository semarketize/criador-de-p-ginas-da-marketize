import { getRestrictedCorsHeaders } from "../_shared/cors.ts";
import { requireUser, rateLimit, tooManyRequests, dbRateLimit } from "../_shared/auth.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function resolvePublicUrl(
  supabase: ReturnType<typeof createClient>,
  pageId: string,
  slug: string,
): Promise<string> {
  const { data: dom } = await supabase
    .from('custom_domains')
    .select('domain, status')
    .eq('page_id', pageId)
    .in('status', ['active', 'verified'])
    .maybeSingle();
  if (dom?.domain) return `https://${dom.domain}/p/${slug}`;

  const envBase = Deno.env.get('PUBLIC_SITE_URL');
  const base = (envBase && envBase.trim()) || 'https://page-pal-ai-25.lovable.app';
  return `${base.replace(/\/$/, '')}/p/${slug}`;
}

Deno.serve(async (req) => {
  const corsHeaders = await getRestrictedCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const auth = await requireUser(req);
    if (!auth) {
      return new Response(JSON.stringify({ error: 'Não autorizado' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!rateLimit(`regen-thumb:${auth.user.id}`, 10, 60_000)) {
      return tooManyRequests(60, corsHeaders);
    }
    const rl = await dbRateLimit(auth.user.id, "regenerate-thumbnail", 10, 60);
    if (!rl.allowed) return tooManyRequests(rl.retryAfter, corsHeaders);

    const { page_id } = await req.json();
    if (!page_id || typeof page_id !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing page_id' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: page, error } = await supabase
      .from('pages')
      .select('id, slug, status, user_id')
      .eq('id', page_id)
      .single();
    if (error || !page) {
      return new Response(JSON.stringify({ error: 'Page not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (page.user_id !== auth.user.id) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (page.status !== 'published') {
      return new Response(JSON.stringify({ error: 'Página não publicada' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const targetUrl = await resolvePublicUrl(supabase, page.id, page.slug);

    // Pre-check: a URL pública tem de responder 200
    try {
      const head = await fetch(targetUrl, { method: 'GET', redirect: 'follow' });
      if (!head.ok) {
        return new Response(JSON.stringify({
          error: `Página pública devolveu ${head.status} em ${targetUrl}. Verifica se está realmente acessível.`,
        }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    } catch (e) {
      return new Response(JSON.stringify({
        error: `Não consegui aceder a ${targetUrl}: ${(e as Error).message}`,
      }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const apiUrl =
      `https://api.microlink.io/?url=${encodeURIComponent(targetUrl)}` +
      `&screenshot=true&meta=false&embed=screenshot.url&fullPage=false` +
      `&viewport.width=1280&viewport.height=720&type=jpeg&waitUntil=networkidle0`;

    const res = await fetch(apiUrl);
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      return new Response(JSON.stringify({
        error: `microlink ${res.status}: ${body.slice(0, 200)}`,
      }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const bytes = new Uint8Array(await (await res.blob()).arrayBuffer());
    if (bytes.length < 500) {
      return new Response(JSON.stringify({ error: 'Microlink devolveu imagem inválida (< 500 bytes)' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const path = `thumbnails/${page.id}.jpg`;
    const { error: upErr } = await supabase.storage
      .from('page-assets')
      .upload(path, bytes, { contentType: 'image/jpeg', upsert: true, cacheControl: '60' });
    if (upErr) {
      return new Response(JSON.stringify({ error: upErr.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: pub } = supabase.storage.from('page-assets').getPublicUrl(path);
    const publicUrl = `${pub.publicUrl}?v=${Date.now()}`;
    await supabase.from('pages')
      .update({ thumbnail_url: publicUrl, thumbnail_updated_at: new Date().toISOString() })
      .eq('id', page.id);

    console.log(`[regenerate-thumbnail] ok ${page.id} from ${targetUrl}`);
    return new Response(JSON.stringify({ success: true, thumbnail_url: publicUrl, source_url: targetUrl }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('[regenerate-thumbnail] error', err);
    return new Response(JSON.stringify({ error: (err as Error).message || 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
