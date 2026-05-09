import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getRestrictedCorsHeaders } from "../_shared/cors.ts";
import { requireUser, rateLimit, bodyTooLarge, dbRateLimit, tooManyRequests } from "../_shared/auth.ts";

const TEXT_ONLY_PROMPT = `You are a professional copywriter specializing in landing pages for small and medium businesses.
You will receive the current content of a landing page section as JSON. Your job is to rewrite and improve the text content to make it more compelling, professional, and conversion-focused.

Rules:
- Write ALL copy in Portuguese (Portugal).
- Keep the EXACT SAME JSON structure. Only change text values (titles, subtitles, descriptions, quotes, button text, etc).
- Do NOT change structural fields like "type", "variant", "icon", "link", "url", "src", "avatarUrl", etc.
- Make the copy more persuasive, specific, and engaging.
- Use power words and emotional triggers where appropriate.
- Keep it concise — don't make texts significantly longer.
- Return a JSON object with a "content" key containing the improved content.
- Return ONLY valid JSON, no markdown, no explanation.`;

const FULL_PROMPT = `You are a professional web designer and copywriter specializing in landing pages for small and medium businesses.
You will receive the current content and style of a landing page section as JSON, along with a user instruction.
Your job is to apply the user's requested changes — which may include text improvements, color changes, style modifications, or any combination.

Rules:
- Write ALL copy in Portuguese (Portugal).
- Follow the user's instruction precisely.
- For text changes: make copy more persuasive and engaging.
- For style changes: apply the requested colors, fonts, sizes, etc.
- Content changes go in the "content" key (same structure as input).
- Style changes go in the "style" key (CSS-like properties: backgroundColor, textColor, padding, margin, borderRadius, shadow, etc.).
- Only include "content" if content was changed. Only include "style" if style was changed.
- Do NOT change structural fields like "type", "variant", "icon" names, "link", "url", "src", "avatarUrl", etc. unless the user explicitly asks.
- Color values should be valid CSS (hex, rgb, hsl).
- Return ONLY valid JSON with "content" and/or "style" keys, no markdown, no explanation.`;

serve(async (req) => {
  const corsHeaders = await getRestrictedCorsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 🔒 SEGURANÇA [VULN-1]: exige autenticação — previne abuso do gateway pago de IA
    const auth = await requireUser(req);
    if (!auth) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (bodyTooLarge(req, 64 * 1024)) {
      return new Response(JSON.stringify({ error: "Payload demasiado grande" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!rateLimit(`improve:${auth.user.id}`, 30, 60_000)) {
      return tooManyRequests(60, corsHeaders);
    }
    // Bloqueio progressivo persistente (DB): 20/min, escala a 1h se reincidente
    const rl = await dbRateLimit(auth.user.id, "improve-section", 20, 60);
    if (!rl.allowed) return tooManyRequests(rl.retryAfter, corsHeaders);

    const { sectionType, content, style, prompt } = await req.json();
    if (!sectionType || typeof sectionType !== "string" || sectionType.length > 50 || !content) {
      return new Response(JSON.stringify({ error: "sectionType e content são obrigatórios" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (prompt && (typeof prompt !== "string" || prompt.length > 2000)) {
      return new Response(JSON.stringify({ error: "prompt inválido" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const hasPrompt = prompt && prompt.trim().length > 0;
    const systemPrompt = hasPrompt ? FULL_PROMPT : TEXT_ONLY_PROMPT;

    let userMessage: string;
    if (hasPrompt) {
      userMessage = `Section type: "${sectionType}"

User instruction: "${prompt}"

Current content:
${JSON.stringify(content, null, 2)}

Current style:
${JSON.stringify(style || {}, null, 2)}

Apply the user's instruction and return the result as JSON with "content" and/or "style" keys.`;
    } else {
      userMessage = `Improve the text content of this "${sectionType}" section. Return a JSON object with a "content" key containing the improved content:\n\n${JSON.stringify(content, null, 2)}`;
    }

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage },
          ],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Limite de pedidos excedido. Tente novamente em alguns segundos." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Créditos insuficientes. Adicione créditos ao seu workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;

    if (!rawContent) {
      throw new Error("No content in AI response");
    }

    let jsonStr = rawContent.trim();
    if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const parsed = JSON.parse(jsonStr);

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("improve-section error:", e);
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
