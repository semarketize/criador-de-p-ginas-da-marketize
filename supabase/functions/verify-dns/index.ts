const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const DOMAIN_REGEX = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/
const LOVABLE_IP = '185.158.133.1'
const LOVABLE_CNAME = 'cname.lovable.app'
const PROXY_CNAME = 'proxy.semarketize.com'

async function checkReachable(domain: string): Promise<boolean> {
  try {
    const res = await fetch(`https://${domain}`, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    })
    // 2xx or 3xx means reachable
    return res.status >= 200 && res.status < 400
  } catch {
    return false
  }
}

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

    let dnsConfigured = false
    if (type === 'A') {
      dnsConfigured = records.some((r: any) => r.value === LOVABLE_IP)
    } else {
      dnsConfigured = records.some((r: any) => 
        r.value.toLowerCase() === LOVABLE_CNAME || 
        r.value.toLowerCase().endsWith('.' + LOVABLE_CNAME) ||
        r.value.toLowerCase() === PROXY_CNAME ||
        r.value.toLowerCase().endsWith('.' + PROXY_CNAME)
      )
    }

    // If DNS is configured, perform HTTP health check
    let reachable = false
    if (dnsConfigured) {
      reachable = await checkReachable(domain)
    }

    let status: string
    if (!dnsConfigured) {
      status = records.length > 0 ? 'misconfigured' : 'not_found'
    } else if (reachable) {
      status = 'active'
    } else {
      status = 'dns_ok'
    }

    return new Response(JSON.stringify({
      domain,
      type,
      records,
      configured: dnsConfigured,
      reachable,
      status,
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
