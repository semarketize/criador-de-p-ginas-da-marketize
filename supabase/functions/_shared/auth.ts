// 🔒 SEGURANÇA: helper partilhado para validar JWT de utilizador autenticado
// em Edge Functions com `verify_jwt = false`. Previne A2 (auth removida)
// e mitiga VULN-1 (AI credit burn por endpoints públicos não autenticados).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export interface AuthResult {
  user: { id: string; email?: string };
}

/**
 * Valida o header Authorization e devolve o utilizador.
 * Devolve `null` se falhar — chamador deve responder 401.
 */
export async function requireUser(req: Request): Promise<AuthResult | null> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;
    return { user: { id: data.user.id, email: data.user.email } };
  } catch {
    return null;
  }
}

/**
 * Limite simples de tamanho de body. Devolve `true` se exceder.
 * Mitiga VULN-4 (DoS por payload gigante).
 */
export function bodyTooLarge(req: Request, maxBytes: number): boolean {
  const len = Number(req.headers.get("content-length") || "0");
  return len > 0 && len > maxBytes;
}

/**
 * Rate limiter em memória (por instância de edge function).
 * Não substitui um WAF mas eleva significativamente o custo de abuso.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count += 1;
  return true;
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
