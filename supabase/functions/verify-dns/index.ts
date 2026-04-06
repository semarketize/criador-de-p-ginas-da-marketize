const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const DOMAIN_REGEX = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/
const LOVABLE_IP = '185.158.133.1'
const LOVABLE_CNAME = 'cname.lovable.app'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Não autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Não autorizado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { domain, type } = await req.json()

    if (!domain || typeof domain !== 'string' || !DOMAIN_REGEX.test(domain)) {
      return new Response(JSON.stringify({ error: 'Domínio inválido' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (type !== 'A' && type !== 'CNAME') {
      return new Response(JSON.stringify({ error: 'Tipo deve ser A ou CNAME' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const dnsUrl = `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`
    const dnsResponse = await fetch(dnsUrl)
    const dnsData = await dnsResponse.json()

    const records = (dnsData.Answer || []).map((a: any) => ({
      type: type,
      name: a.name,
      value: (a.data || '').replace(/\.$/, ''),
      ttl: a.TTL,
    }))

    let configured = false
    if (type === 'A') {
      configured = records.some((r: any) => r.value === LOVABLE_IP)
    } else {
      configured = records.some((r: any) => r.value.toLowerCase() === LOVABLE_CNAME || r.value.toLowerCase().endsWith('.' + LOVABLE_CNAME))
    }

    return new Response(JSON.stringify({
      domain,
      type,
      records,
      configured,
      status: configured ? 'active' : records.length > 0 ? 'misconfigured' : 'not_found',
      checkedAt: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Erro interno: ' + (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
