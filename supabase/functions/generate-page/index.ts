import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getRestrictedCorsHeaders } from "../_shared/cors.ts";
import { requireUser, rateLimit, clientIp, bodyTooLarge, dbRateLimit, tooManyRequests } from "../_shared/auth.ts";

const SYSTEM_PROMPT = `You are a creative landing page generator for small and medium businesses (PMEs).
Given a strategic briefing about a business, generate a complete landing page structure as JSON.

You MUST return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "title": "Page title",
  "theme": { "palette": "slate|blue|emerald|violet|rose|amber|cyan|indigo|coral|teal|crimson|luxury", "fonts": "modern|classic|bold" },
  "sections": [
    {
      "type": "hero",
      "content": {
        "title": "...",
        "subtitle": "...",
        "ctaText": "...",
        "ctaLink": "#contact",
        "variant": "centered|split|minimal|gradient|full-image|video-bg|hero-stats",
        "titleStyle": { "color": "#hex", "fontSize": 48, "fontWeight": "800" },
        "subtitleStyle": { "color": "#hex", "fontSize": 18 },
        "ctaStyle": { "bgColor": "#hex", "textColor": "#hex", "borderRadius": 8 }
      }
    },
    {
      "type": "features",
      "content": {
        "title": "...",
        "subtitle": "...",
        "items": [
          { "icon": "Zap|Shield|TrendingUp|Star|Heart|Globe|Rocket|Target|Award|CheckCircle|Clock|Users|BarChart|Lock|Lightbulb|Layers", "title": "...", "description": "..." }
        ],
        "variant": "grid|list|cards|icon-left|bordered|alternating",
        "columns": 3
      }
    },
    {
      "type": "stats",
      "content": {
        "title": "...",
        "subtitle": "...",
        "items": [{ "value": "500", "label": "...", "suffix": "+" }],
        "variant": "inline|cards|centered|gradient"
      }
    },
    {
      "type": "cta",
      "content": {
        "title": "...",
        "subtitle": "...",
        "buttonText": "...",
        "buttonLink": "#",
        "variant": "banner|card|minimal|split-image|gradient|floating"
      }
    },
    {
      "type": "testimonials",
      "content": {
        "title": "...",
        "items": [
          { "quote": "...", "author": "...", "role": "...", "avatarUrl": "" }
        ],
        "variant": "cards|carousel|simple|large-quote|minimal|grid"
      }
    },
    {
      "type": "faq",
      "content": {
        "title": "...",
        "subtitle": "...",
        "items": [
          { "question": "...", "answer": "..." }
        ],
        "variant": "accordion|two-column|cards|minimal"
      }
    },
    {
      "type": "pricing",
      "content": {
        "title": "...",
        "subtitle": "...",
        "plans": [
          { "name": "...", "price": "29", "period": "/mês", "description": "...", "features": ["..."], "ctaText": "...", "ctaLink": "#", "highlighted": false }
        ],
        "variant": "cards|comparison|minimal|gradient"
      }
    },
    {
      "type": "contact",
      "content": {
        "title": "...",
        "subtitle": "...",
        "fields": [{ "label": "Nome", "type": "text", "required": true }],
        "buttonText": "Enviar",
        "variant": "simple|split|card|minimal"
      }
    },
    {
      "type": "footer",
      "content": {
        "companyName": "...",
        "description": "...",
        "links": [{ "label": "...", "url": "#" }],
        "socialLinks": [],
        "variant": "simple|columns|minimal|centered|dark-gradient"
      }
    }
  ]
}

CREATIVE LAYOUT RULES:
- DO NOT use the same variant for consecutive sections. Mix different visual styles.
- Use bold variants like "gradient", "split-image", "floating", "large-quote", "dark-gradient", "alternating" — not just "grid" and "cards" everywhere.
- Choose a color palette that matches the business personality. Use vibrant palettes (amber, coral, indigo, crimson, cyan) for creative/modern businesses, and professional palettes (slate, blue, teal) for corporate ones.
- For the hero, consider using "gradient" or "hero-stats" for impact, not just "centered" every time.
- Vary the section order — don't always follow hero→features→cta→testimonials. Consider stats, pricing, or contact sections earlier.
- When visual references or style descriptions are provided, adapt the layout choices, palette, and variant selections to match that aesthetic direction.

COPY RULES:
- Write ALL copy in Portuguese (Portugal).
- Choose 4-8 sections that make sense for the business. Always include hero and footer.
- Generate 3-4 features, 2-3 testimonials (realistic fictional), 3-5 FAQ items.
- Available icons: Zap, Shield, TrendingUp, Star, Heart, Globe, Rocket, Target, Award, CheckCircle, Clock, Users, BarChart, Lock, Lightbulb, Layers.
- Do NOT wrap in markdown code blocks. Return raw JSON only.

STRATEGIC COPY RULES:
- If a "Proposta de valor / diferenciadores" is provided, weave those unique selling points into the hero title/subtitle, features, and CTA. Make them the central message.
- If "Objetivo(s) da página" are provided, optimize the copy and CTAs accordingly:
  - "Gerar leads" → strong lead capture CTA, form-oriented language
  - "Vender produto/serviço" → benefit-driven copy, urgency, social proof emphasis
  - "Marcar consultas" → availability, ease of booking, trust signals
  - "Aumentar notoriedade" → brand storytelling, mission, values
  - "Captar emails" → value exchange, free resource offers
  - "Informar / Educar" → educational tone, expertise demonstration
- If "Palavras-chave SEO" are provided, naturally incorporate them into headings, subheadings, and body copy without keyword stuffing.
- If "Concorrentes de referência" are mentioned, position the copy to implicitly differentiate from them without naming them.
- If "Referências visuais" or "Estilo visual" are provided, use them to guide your choice of palette, variants, and section layout to match that aesthetic.
- Make the copy compelling, specific to the business, and professionally persuasive.
- Every CTA should be action-oriented and aligned with the page objectives.`;

serve(async (req) => {
  const corsHeaders = await getRestrictedCorsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 🔒 SEGURANÇA [VULN-1]: exige utilizador autenticado — previne AI credit burn (CWE-862)
    const auth = await requireUser(req);
    if (!auth) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // 🔒 SEGURANÇA [VULN-4/VULN-6]: limita tamanho do payload e rate-limit por utilizador
    if (bodyTooLarge(req, 16 * 1024)) {
      return new Response(JSON.stringify({ error: "Payload demasiado grande" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!rateLimit(`gen-page:${auth.user.id}`, 10, 60_000)) {
      return tooManyRequests(60, corsHeaders);
    }
    // Bloqueio progressivo persistente — gen-page é caro: 8/min, 30/h
    const rl = await dbRateLimit(auth.user.id, "generate-page", 8, 60);
    if (!rl.allowed) return tooManyRequests(rl.retryAfter, corsHeaders);
    const rlH = await dbRateLimit(auth.user.id, "generate-page:hour", 30, 3600);
    if (!rlH.allowed) return tooManyRequests(rlH.retryAfter, corsHeaders);

    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== "string" || prompt.length > 8000) {
      return new Response(JSON.stringify({ error: "prompt inválido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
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
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Generate a creative, visually distinctive landing page based on this strategic briefing:\n\n${prompt}`,
            },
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

    // Clean potential markdown wrapping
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
    console.error("generate-page error:", e);
    const msg = e instanceof Error ? e.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
