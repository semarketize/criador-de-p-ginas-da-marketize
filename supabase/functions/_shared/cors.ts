import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const STATIC_ORIGINS = [
  "https://page-pal-ai-25.lovable.app",
  "https://id-preview--f2c8d985-f78b-46cd-9702-b6f78ed087a1.lovable.app",
  "https://pages.semarketize.com",
  "https://www.pages.semarketize.com",
  "https://semarketize.com",
  "https://www.semarketize.com",
  "http://localhost:8080",
  "http://localhost:5173",
];

// Allow any Vercel preview deployment subdomain
const ORIGIN_REGEXES = [
  /^https:\/\/[a-z0-9-]+\.vercel\.app$/i,
];

const ALLOWED_HEADERS =
  "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version";

// In-memory cache for custom domains (TTL 5 minutes)
let cachedDomains: string[] = [];
let cacheExpiry = 0;

async function fetchCustomDomains(): Promise<string[]> {
  const now = Date.now();
  if (now < cacheExpiry) return cachedDomains;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data } = await supabase
      .from("custom_domains")
      .select("domain")
      .eq("status", "active");

    cachedDomains = (data || []).flatMap((d: { domain: string }) => [
      `https://${d.domain}`,
      `https://www.${d.domain}`,
    ]);
    cacheExpiry = now + 5 * 60 * 1000; // 5 min TTL
  } catch (e) {
    console.error("Failed to fetch custom domains for CORS:", e);
    // Keep stale cache on error
  }

  return cachedDomains;
}

export async function getRestrictedCorsHeaders(req: Request): Promise<Record<string, string>> {
  const origin = req.headers.get("Origin") || "";

  // Fast path: check static origins first
  if (STATIC_ORIGINS.includes(origin)) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    };
  }

  // Regex allowlist (e.g., Vercel preview subdomains)
  if (origin && ORIGIN_REGEXES.some((re) => re.test(origin))) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    };
  }

  // Check dynamic custom domains
  const dynamicOrigins = await fetchCustomDomains();
  const allowed = dynamicOrigins.includes(origin);

  return {
    "Access-Control-Allow-Origin": allowed ? origin : "",
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
  };
}
