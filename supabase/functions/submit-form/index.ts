import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { rateLimit, clientIp, bodyTooLarge } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// 🔒 SEGURANÇA [VULN-4]: limites estritos para prevenir DoS / database flood
const MAX_BODY_BYTES = 32 * 1024;          // 32 KB total
const MAX_FIELDS = 30;                     // máx campos no `data`
const MAX_FIELD_LENGTH = 5000;             // máx chars por campo string
const MAX_KEY_LENGTH = 100;                // máx chars por nome de campo

function sanitizeData(data: Record<string, unknown>): Record<string, unknown> | null {
  const keys = Object.keys(data);
  if (keys.length > MAX_FIELDS) return null;
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    if (k.length > MAX_KEY_LENGTH) return null;
    const v = data[k];
    if (v === null || typeof v === 'boolean' || typeof v === 'number') {
      out[k] = v;
    } else if (typeof v === 'string') {
      if (v.length > MAX_FIELD_LENGTH) return null;
      out[k] = v;
    } else {
      // Rejeita objetos/arrays aninhados — mantém shape previsível
      return null;
    }
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 🔒 SEGURANÇA [VULN-4]: Content-Length pré-flight
    if (bodyTooLarge(req, MAX_BODY_BYTES)) {
      return new Response(JSON.stringify({ error: 'Payload too large' }), {
        status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 🔒 SEGURANÇA [VULN-9]: rate-limit por IP — 5 submissões / 60s
    const ip = clientIp(req);
    if (!rateLimit(`submit:${ip}`, 5, 60_000)) {
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { page_id, data, referrer } = await req.json();

    if (!page_id || typeof page_id !== 'string' || page_id.length > 100) {
      return new Response(JSON.stringify({ error: 'page_id is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return new Response(JSON.stringify({ error: 'data is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Honeypot — bot detected, retorna sucesso silenciosamente
    if ((data as Record<string, unknown>)._hp_field) {
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 🔒 SEGURANÇA [Lei 2 — Mass Assignment]: schema-restrict + length caps
    const cleanData = sanitizeData(data as Record<string, unknown>);
    if (!cleanData) {
      return new Response(JSON.stringify({ error: 'Invalid form data' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    delete cleanData._hp_field;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Verify page exists and is published
    const { data: page, error: pageError } = await supabase
      .from('pages')
      .select('id')
      .eq('id', page_id)
      .eq('status', 'published')
      .single();

    if (pageError || !page) {
      return new Response(JSON.stringify({ error: 'Page not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const safeReferrer = typeof referrer === 'string' ? referrer.slice(0, 500) : null;

    const { error } = await supabase
      .from('form_submissions')
      .insert({
        page_id,
        data: cleanData,
        referrer: safeReferrer,
      });

    if (error) throw error;

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    // 🔒 SEGURANÇA [VULN-11]: log interno detalhado, mensagem genérica ao cliente
    console.error('submit-form error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
