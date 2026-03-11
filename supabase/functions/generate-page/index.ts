import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are a landing page generator for small and medium businesses (PMEs).
Given a description of a business, generate a complete landing page structure as JSON.

You MUST return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "title": "Page title",
  "theme": { "palette": "slate|blue|emerald|violet|rose", "fonts": "modern|classic|bold" },
  "sections": [
    {
      "type": "hero",
      "content": {
        "title": "...",
        "subtitle": "...",
        "ctaText": "...",
        "ctaLink": "#contact",
        "variant": "centered"
      }
    },
    {
      "type": "features",
      "content": {
        "title": "...",
        "subtitle": "...",
        "items": [
          { "icon": "Zap|Shield|TrendingUp|Star|Heart|Globe", "title": "...", "description": "..." }
        ],
        "variant": "grid"
      }
    },
    {
      "type": "cta",
      "content": {
        "title": "...",
        "subtitle": "...",
        "buttonText": "...",
        "buttonLink": "#",
        "variant": "banner"
      }
    },
    {
      "type": "testimonials",
      "content": {
        "title": "...",
        "items": [
          { "quote": "...", "author": "...", "role": "...", "avatarUrl": "" }
        ],
        "variant": "cards"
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
        "variant": "accordion"
      }
    },
    {
      "type": "footer",
      "content": {
        "companyName": "...",
        "description": "...",
        "links": [{ "label": "...", "url": "#" }],
        "socialLinks": [],
        "variant": "simple"
      }
    }
  ]
}

Rules:
- Write ALL copy in Portuguese (Portugal).
- Choose 4-6 sections that make sense for the business. Always include hero and footer.
- Generate 3-4 features, 2-3 testimonials (realistic fictional), 3-5 FAQ items.
- Choose an appropriate color palette and font pair for the business type.
- Available icons: Zap, Shield, TrendingUp, Star, Heart, Globe.
- Make the copy compelling, specific to the business, and professional.
- Do NOT wrap in markdown code blocks. Return raw JSON only.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== "string") {
      return new Response(JSON.stringify({ error: "prompt is required" }), {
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
              content: `Generate a landing page for: ${prompt}`,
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
