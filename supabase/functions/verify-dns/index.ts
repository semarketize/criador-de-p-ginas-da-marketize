import { getRestrictedCorsHeaders } from "../_shared/cors.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const DOMAIN_REGEX = /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/
const LOVABLE_IP = '185.158.133.1'
const LOVABLE_CNAME = 'cname.lovable.app'
const PROXY_CNAME = 'proxy.semarketize.com'

// HTTP status codes that indicate origin/proxy is unreachable
const ORIGIN_ERROR_CODES = new Set([502, 520, 521, 522, 523, 524, 525, 526, 527, 530])

// 🔒 SEGURANÇA [VULN-7]: bloqueia ranges privados/loopback/IMDS para mitigar SSRF (CWE-918)
function isPrivateIp(ip: string): boolean {
  // IPv4
  const m = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;        // IMDS / link-local
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;                       // multicast / reserved
    return false;
  }
  // IPv6 — bloqueio defensivo
  const lower = ip.toLowerCase();
  if (lower === '::1' || lower.startsWith('fc') || lower.startsWith('fd') ||
      lower.startsWith('fe80') || lower === '::') return true;
  return false;
}

async function resolvesToPublicIp(domain: string): Promise<boolean> {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=A`,
      { signal: AbortSignal.timeout(5000) });
    const j = await r.json();
    const answers = (j.Answer || []) as Array<{ data?: string }>;
    if (!answers.length) return false;
    return answers.every(a => a.data && !isPrivateIp(a.data));
  } catch { return false; }
}

async function checkReachable(domain: string): Promise<{ ok: boolean; statusCode?: number }> {
  // 🔒 SEGURANÇA [VULN-7]: resolve antes do fetch e rejeita se algum IP for interno
  if (!(await resolvesToPublicIp(domain))) return { ok: false };
  try {
    const res = await fetch(`https://${domain}`, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    })
    if (ORIGIN_ERROR_CODES.has(res.status)) {
      return { ok: false, statusCode: res.status }
    }
    return { ok: res.status >= 200 && res.status < 400, statusCode: res.status }
  } catch {
    return { ok: false }
  }
}

Deno.serve(async (req) => {
  const corsHeaders = await getRestrictedCorsHeaders(req);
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

    // If CNAME query returned no records, check if domain resolves via A records
    // (Cloudflare proxy hides CNAMEs and returns A records instead)
    if (!dnsConfigured && type === 'CNAME' && records.length === 0) {
      const aUrl = `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=A`
      const aResponse = await fetch(aUrl)
      const aData = await aResponse.json()
      const aRecords = aData.Answer || []
      
      if (aRecords.length > 0) {
        // Domain resolves via A records — likely Cloudflare proxied
        dnsConfigured = true
        aRecords.forEach((a: any) => {
          records.push({
            type: 'A (proxied)',
            name: a.name,
            value: (a.data || '').replace(/\.$/, ''),
            ttl: a.TTL,
          })
        })
      }
    }

    // If DNS is configured, perform HTTP health check
    let reachable = false
    let httpStatusCode: number | undefined
    if (dnsConfigured) {
      const check = await checkReachable(domain)
      reachable = check.ok
      httpStatusCode = check.statusCode
    }

    // Check if domain is Cloudflare-proxied (A records with proxied type)
    const isCloudflareProxied = records.some((r: any) => r.type === 'A (proxied)')

    let status: string
    if (!dnsConfigured) {
      status = records.length > 0 ? 'misconfigured' : 'not_found'
    } else if (reachable) {
      status = 'active'
    } else if (httpStatusCode && ORIGIN_ERROR_CODES.has(httpStatusCode)) {
      // DNS is correct but origin/proxy returned an error (522, etc.)
      status = 'origin_unreachable'
    } else {
      status = 'dns_ok'
    }

    return new Response(JSON.stringify({
      domain,
      type,
      records,
      configured: dnsConfigured,
      reachable,
      httpStatusCode,
      status,
      checkedAt: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    // 🔒 SEGURANÇA [VULN-11]: não vazar internals
    console.error('verify-dns error:', err);
    return new Response(JSON.stringify({ error: 'Erro interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
