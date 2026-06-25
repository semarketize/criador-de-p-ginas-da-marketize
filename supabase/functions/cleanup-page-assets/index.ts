import { getRestrictedCorsHeaders } from "../_shared/cors.ts";
import { requireUser, rateLimit, tooManyRequests } from "../_shared/auth.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/**
 * Apaga ficheiros estáticos (HTML pré-gerado + thumbnail) do bucket público
 * quando uma página é despublicada ou eliminada. Evita que conteúdo
 * retirado permaneça acessível por URL direto do storage.
 */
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
    if (!rateLimit(`cleanup-assets:${auth.user.id}`, 30, 60_000)) {
      return tooManyRequests(60, corsHeaders);
    }

    const { page_id, slug } = await req.json();
    if (!page_id || typeof page_id !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing page_id' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Confirma propriedade — se ainda existir, page.user_id tem de bater.
    // Quando a página já foi apagada (cascata), o cliente envia também o slug
    // para podermos remover os ficheiros mesmo sem registo na DB.
    let ownedSlug: string | null = typeof slug === 'string' ? slug : null;
    const { data: page } = await supabase
      .from('pages')
      .select('id, slug, user_id')
      .eq('id', page_id)
      .maybeSingle();

    if (page) {
      if (page.user_id !== auth.user.id) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      ownedSlug = page.slug;
    }

    const paths = [
      `static/${page_id}.html`,
      `thumbnails/${page_id}.jpg`,
    ];
    if (ownedSlug) paths.push(`static/slug-${ownedSlug}.html`);

    const { error: rmErr } = await supabase.storage.from('page-assets').remove(paths);
    if (rmErr) {
      console.error('[cleanup-page-assets] remove failed:', rmErr.message);
      return new Response(JSON.stringify({ error: 'Falha ao limpar ficheiros.' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Limpa também a referência ao thumbnail na DB (se a página ainda existir)
    if (page) {
      await supabase.from('pages')
        .update({ thumbnail_url: null, thumbnail_updated_at: null })
        .eq('id', page_id);
    }

    console.log(`[cleanup-page-assets] removed assets for ${page_id}`);
    return new Response(JSON.stringify({ success: true, removed: paths }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('[cleanup-page-assets] error', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
