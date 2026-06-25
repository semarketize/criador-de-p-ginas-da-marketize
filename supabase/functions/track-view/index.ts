import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { rateLimit, clientIp, bodyTooLarge } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 🔒 SEGURANÇA [VULN-4]: payload mínimo (track-view só carrega page_id + referrer)
    if (bodyTooLarge(req, 2 * 1024)) {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 🔒 SEGURANÇA [VULN-5]: rate-limit por IP — 60 views/min (legitimate hot reload OK)
    const ip = clientIp(req);
    if (!rateLimit(`view:${ip}`, 60, 60_000)) {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { page_id, referrer } = await req.json();

    if (!page_id || typeof page_id !== 'string' || page_id.length > 100) {
      return new Response(JSON.stringify({ error: 'page_id is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // 🔒 SEGURANÇA: verifica que a página existe e está publicada antes de inserir
    // — evita poluição de analytics com page_ids arbitrários (draft / inexistentes).
    const { data: page, error: pageError } = await supabase
      .from('pages')
      .select('id')
      .eq('id', page_id)
      .eq('status', 'published')
      .maybeSingle();

    if (pageError || !page) {
      // Resposta silenciosa — não revela existência da página
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const country = req.headers.get('cf-ipcountry') || req.headers.get('x-country') || null;
    const safeCountry = country && country.length <= 4 ? country : null;
    const safeReferrer = typeof referrer === 'string' ? referrer.slice(0, 500) : null;

    const { error: insertError } = await supabase
      .from('page_views')
      .insert({
        page_id,
        referrer: safeReferrer,
        country: safeCountry,
      });

    if (insertError) {
      console.error('[track-view] insert failed:', insertError.message);
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
