import { getRestrictedCorsHeaders } from "../_shared/cors.ts";
import { requireUser, rateLimit, tooManyRequests, dbRateLimit } from "../_shared/auth.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

    const baseSite = Deno.env.get('PUBLIC_SITE_URL') || 'https://pages.semarketize.com';
    const targetUrl = `${baseSite.replace(/\/$/, '')}/p/${page.slug}`;
    const apiUrl =
      `https://api.microlink.io/?url=${encodeURIComponent(targetUrl)}` +
      `&screenshot=true&meta=false&embed=screenshot.url&fullPage=false` +
      `&viewport.width=1280&viewport.height=720&type=jpeg&waitUntil=networkidle0`;

    const res = await fetch(apiUrl);
    if (!res.ok) {
      return new Response(JSON.stringify({ error: 'Falha ao capturar screenshot' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const bytes = new Uint8Array(await (await res.blob()).arrayBuffer());
    if (bytes.length < 500) {
      return new Response(JSON.stringify({ error: 'Screenshot inválido' }), {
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

    return new Response(JSON.stringify({ success: true, thumbnail_url: publicUrl }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('[regenerate-thumbnail] error', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
