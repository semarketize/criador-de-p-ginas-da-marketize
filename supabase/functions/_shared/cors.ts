const ALLOWED_ORIGINS = [
  "https://page-pal-ai-25.lovable.app",
  "https://id-preview--f2c8d985-f78b-46cd-9702-b6f78ed087a1.lovable.app",
  "http://localhost:8080",
  "http://localhost:5173",
];

const ALLOWED_HEADERS =
  "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version";

export function getRestrictedCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(origin) ? origin : "",
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
  };
}
