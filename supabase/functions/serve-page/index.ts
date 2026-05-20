const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { getPageSecurityHeaders } from '../_shared/securityHeaders.ts'

// Inline HTML generation logic (mirrors exportHtml.ts for server-side use)

interface ThemeVars {
  primary: string;
  primaryFg: string;
  accent: string;
  fontDisplay: string;
  fontBody: string;
}

interface PageTheme {
  palette: string;
  fonts: string;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    ogImage?: string;
    facebookPixelId?: string;
    googleAnalyticsId?: string;
    gtmId?: string;
  };
}

function getThemeVars(theme: PageTheme): ThemeVars {
  const palettes: Record<string, { primary: string; primaryFg: string; accent: string }> = {
    slate: { primary: 'hsl(220,20%,10%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(220,90%,55%)' },
    blue: { primary: 'hsl(220,90%,50%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(200,90%,55%)' },
    emerald: { primary: 'hsl(160,70%,40%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(140,60%,45%)' },
    violet: { primary: 'hsl(270,70%,55%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(290,60%,50%)' },
    rose: { primary: 'hsl(350,70%,55%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(330,60%,50%)' },
  };
  const fonts: Record<string, { display: string; body: string }> = {
    modern: { display: "'Figtree', sans-serif", body: "'Figtree', sans-serif" },
    classic: { display: "Georgia, 'Times New Roman', serif", body: "'Figtree', sans-serif" },
    bold: { display: "'Sora', sans-serif", body: "'Figtree', sans-serif" },
  };
  const p = palettes[theme.palette] || palettes.slate;
  const f = fonts[theme.fonts] || fonts.modern;
  return { ...p, fontDisplay: f.display, fontBody: f.body };
}

function esc(str: string): string {
  // 🔒 SEGURANÇA [VULN-10]: escapar também aspas simples e barra para defesa em profundidade contra XSS
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/\//g, '&#x2F;');
}

const SVG_ICONS: Record<string, string> = {
  Zap: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
  Shield: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
  TrendingUp: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  Star: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  Heart: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  Globe: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  CheckCircle: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
};

function renderNavbar(c: any, t: ThemeVars): string {
  const links = (c.links || []).map((l: any) => `<a href="${esc(l.url)}" style="font-size:0.875rem;font-weight:500;color:rgba(0,0,0,0.6);text-decoration:none;">${esc(l.label)}</a>`).join('\n        ');
  const logo = c.logoUrl ? `<img src="${esc(c.logoUrl)}" alt="${esc(c.logo || '')}" style="height:2rem;width:auto;object-fit:contain;" />` : '';
  const cta = c.ctaText ? `<a href="${esc(c.ctaLink || '#')}" style="display:inline-block;padding:0.5rem 1.25rem;background:${t.primary};color:${t.primaryFg};border-radius:0.375rem;text-decoration:none;font-size:0.875rem;font-weight:500;">${esc(c.ctaText)}</a>` : '';
  return `<nav style="padding:0.75rem 1.5rem;${c.sticky ? 'position:sticky;top:0;z-index:50;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.1);' : ''}"><div style="max-width:72rem;margin:0 auto;display:flex;align-items:center;justify-content:space-between;"><div style="display:flex;align-items:center;gap:0.75rem;">${logo}<span style="font-family:${t.fontDisplay};font-weight:700;font-size:1.125rem;">${esc(c.logo || '')}</span></div><div style="display:flex;align-items:center;gap:1.5rem;">${links}${cta}</div></div></nav>`;
}

function renderHero(c: any, t: ThemeVars): string {
  const imageHtml = c.imageUrl ? `<div style="flex:1;min-width:300px;"><img src="${esc(c.imageUrl)}" alt="" style="width:100%;border-radius:0.75rem;object-fit:cover;aspect-ratio:4/3;" /></div>` : '';
  const layout = c.imageUrl ? 'display:flex;flex-wrap:wrap;gap:3rem;align-items:center;' : '';
  const textAlign = c.imageUrl ? '' : 'text-align:center;';
  return `<section style="padding:5rem 1.5rem;"><div style="max-width:72rem;margin:0 auto;${layout}"><div style="flex:1;min-width:300px;${textAlign}"><h1 style="font-family:${t.fontDisplay};font-size:3rem;font-weight:700;line-height:1.1;margin:0;">${esc(c.title || '')}</h1><p style="font-family:${t.fontBody};font-size:1.25rem;color:#6b7280;margin-top:1.5rem;${c.imageUrl ? '' : 'max-width:42rem;margin-left:auto;margin-right:auto;'}">${esc(c.subtitle || '')}</p><div style="margin-top:2.5rem;"><a href="${esc(c.ctaLink || '#')}" style="display:inline-block;padding:0.75rem 2rem;background:${t.primary};color:${t.primaryFg};font-family:${t.fontBody};font-weight:500;border-radius:0.5rem;text-decoration:none;font-size:1rem;">${esc(c.ctaText || '')}</a></div></div>${imageHtml}</div></section>`;
}

function renderFeatures(c: any, t: ThemeVars): string {
  const items = (c.items || []).map((item: any) => {
    const icon = SVG_ICONS[item.icon] || SVG_ICONS.Zap;
    return `<div style="text-align:center;"><div style="display:inline-flex;align-items:center;justify-content:center;width:3rem;height:3rem;border-radius:0.75rem;background:${t.primary}15;color:${t.primary};margin-bottom:1rem;">${icon}</div><h3 style="font-family:${t.fontDisplay};font-size:1.125rem;font-weight:600;margin:0;">${esc(item.title || '')}</h3><p style="font-family:${t.fontBody};font-size:0.875rem;color:#6b7280;margin-top:0.5rem;">${esc(item.description || '')}</p></div>`;
  }).join('\n');
  return `<section style="padding:5rem 1.5rem;background:#f9fafb;"><div style="max-width:64rem;margin:0 auto;"><div style="text-align:center;margin-bottom:3.5rem;"><h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;margin:0;">${esc(c.title || '')}</h2><p style="font-family:${t.fontBody};font-size:1.125rem;color:#6b7280;margin-top:1rem;max-width:42rem;margin-left:auto;margin-right:auto;">${esc(c.subtitle || '')}</p></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:2rem;">${items}</div></div></section>`;
}

function renderCta(c: any, t: ThemeVars): string {
  return `<section style="padding:5rem 1.5rem;"><div style="max-width:48rem;margin:0 auto;text-align:center;background:${t.primary};border-radius:1rem;padding:3rem 2rem;"><h2 style="font-family:${t.fontDisplay};font-size:1.875rem;font-weight:700;color:${t.primaryFg};margin:0;">${esc(c.title || '')}</h2><p style="font-family:${t.fontBody};font-size:1.125rem;color:${t.primaryFg};opacity:0.8;margin-top:1rem;">${esc(c.subtitle || '')}</p><div style="margin-top:2rem;"><a href="${esc(c.buttonLink || '#')}" style="display:inline-block;padding:0.75rem 2rem;background:#fff;color:#111;font-weight:500;border-radius:0.5rem;text-decoration:none;">${esc(c.buttonText || '')}</a></div></div></section>`;
}

function renderTestimonials(c: any, t: ThemeVars): string {
  const items = (c.items || []).map((item: any) => `<div style="background:#fff;border-radius:0.75rem;padding:1.5rem;border:1px solid #e5e7eb;"><p style="font-family:${t.fontBody};font-style:italic;margin:0;">"${esc(item.quote || '')}"</p><div style="display:flex;align-items:center;gap:0.75rem;margin-top:1rem;"><div style="width:2.5rem;height:2.5rem;border-radius:50%;background:${t.primary}15;color:${t.primary};display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.875rem;">${esc((item.author || '?').charAt(0))}</div><div><p style="margin:0;font-weight:600;font-size:0.875rem;">${esc(item.author || '')}</p><p style="margin:0;font-size:0.75rem;color:#6b7280;">${esc(item.role || '')}</p></div></div></div>`).join('\n');
  return `<section style="padding:5rem 1.5rem;background:#f9fafb;"><div style="max-width:64rem;margin:0 auto;"><h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;text-align:center;margin:0 0 3.5rem 0;">${esc(c.title || '')}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;">${items}</div></div></section>`;
}

function renderFaq(c: any, t: ThemeVars): string {
  const items = (c.items || []).map((item: any) => `<details style="border-bottom:1px solid #e5e7eb;padding:1rem 0;"><summary style="font-family:${t.fontDisplay};font-weight:600;cursor:pointer;list-style:none;font-size:1rem;">${esc(item.question || '')}</summary><p style="font-family:${t.fontBody};color:#6b7280;margin-top:0.75rem;font-size:0.9375rem;">${esc(item.answer || '')}</p></details>`).join('\n');
  return `<section style="padding:5rem 1.5rem;"><div style="max-width:48rem;margin:0 auto;"><h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;text-align:center;margin:0 0 3.5rem 0;">${esc(c.title || '')}</h2>${items}</div></section>`;
}

function renderFooter(c: any, t: ThemeVars): string {
  const links = (c.links || []).map((l: any) => `<a href="${esc(l.url)}" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.875rem;">${esc(l.label)}</a>`).join('\n      ');
  return `<footer style="padding:3rem 1.5rem;background:#111;color:#fff;"><div style="max-width:64rem;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:2rem;"><div><h3 style="font-family:${t.fontDisplay};font-weight:700;font-size:1.125rem;margin:0;">${esc(c.companyName || '')}</h3><p style="font-size:0.875rem;opacity:0.7;margin-top:0.5rem;max-width:20rem;">${esc(c.description || '')}</p></div><div style="display:flex;gap:1.5rem;">${links}</div></div><div style="max-width:64rem;margin:2rem auto 0;border-top:1px solid rgba(255,255,255,0.1);padding-top:2rem;text-align:center;font-size:0.75rem;opacity:0.5;">© ${new Date().getFullYear()} ${esc(c.companyName || '')}. Todos os direitos reservados.</div></footer>`;
}

function renderPricing(c: any, t: ThemeVars): string {
  const plans = (c.plans || []).map((plan: any) => {
    const features = (plan.features || []).map((f: string) => `<li style="display:flex;align-items:center;gap:0.5rem;font-size:0.875rem;">${SVG_ICONS.CheckCircle || '✓'} ${esc(f)}</li>`).join('\n');
    const bg = plan.highlighted ? `background:${t.primary};color:${t.primaryFg};` : 'background:#fff;border:1px solid #e5e7eb;';
    const btnStyle = plan.highlighted ? 'background:#fff;color:#111;' : `background:${t.primary};color:${t.primaryFg};`;
    return `<div style="${bg}border-radius:1rem;padding:2rem;position:relative;">${plan.highlighted ? '<div style="position:absolute;top:-0.75rem;left:50%;transform:translateX(-50%);padding:0.25rem 0.75rem;border-radius:9999px;font-size:0.75rem;font-weight:600;background:' + t.accent + ';color:#fff;">Popular</div>' : ''}<h3 style="font-family:${t.fontDisplay};font-size:1.25rem;font-weight:700;margin:0;">${esc(plan.name || '')}</h3><p style="font-size:0.875rem;opacity:0.7;margin-top:0.25rem;">${esc(plan.description || '')}</p><div style="margin-top:1rem;"><span style="font-size:2.5rem;font-weight:700;">€${esc(plan.price || '')}</span><span style="font-size:0.875rem;opacity:0.6;">${esc(plan.period || '')}</span></div><ul style="list-style:none;padding:0;margin-top:1.5rem;display:flex;flex-direction:column;gap:0.75rem;">${features}</ul><a href="${esc(plan.ctaLink || '#')}" style="display:block;text-align:center;margin-top:1.5rem;padding:0.75rem;border-radius:0.5rem;font-weight:500;text-decoration:none;${btnStyle}">${esc(plan.ctaText || '')}</a></div>`;
  }).join('\n');
  return `<section style="padding:5rem 1.5rem;"><div style="max-width:72rem;margin:0 auto;"><div style="text-align:center;margin-bottom:3.5rem;"><h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;margin:0;">${esc(c.title || '')}</h2><p style="font-family:${t.fontBody};font-size:1.125rem;color:#6b7280;margin-top:1rem;">${esc(c.subtitle || '')}</p></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:2rem;align-items:start;">${plans}</div></div></section>`;
}

const ALLOWED_INPUT_TYPES = new Set(['text','email','tel','number','url','password','date','time','search']);
function safeInputType(t: any): string {
  return typeof t === 'string' && ALLOWED_INPUT_TYPES.has(t) ? t : 'text';
}
const SAFE_CSS_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%/]+\)|hsla?\([\d\s.,%/]+\)|[a-zA-Z]{1,32})$/;
function safeCssColor(v: any): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (s.length > 64) return null;
  return SAFE_CSS_COLOR_RE.test(s) ? s : null;
}

function renderContact(c: any, t: ThemeVars): string {
  const fields = (c.fields || []).map((f: any) => {
    if (f.type === 'textarea') {
      return `<div><label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:0.375rem;">${esc(f.label)}${f.required ? ' *' : ''}</label><textarea rows="4" style="width:100%;padding:0.75rem;border:1px solid #e5e7eb;border-radius:0.5rem;font-size:0.875rem;resize:none;" placeholder="${esc(f.label)}"></textarea></div>`;
    }
    return `<div><label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:0.375rem;">${esc(f.label)}${f.required ? ' *' : ''}</label><input type="${esc(safeInputType(f.type))}" style="width:100%;padding:0.75rem;border:1px solid #e5e7eb;border-radius:0.5rem;font-size:0.875rem;" placeholder="${esc(f.label)}" /></div>`;
  }).join('\n');
  return `<section style="padding:5rem 1.5rem;"><div style="max-width:36rem;margin:0 auto;"><div style="text-align:center;margin-bottom:2.5rem;"><h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;margin:0;">${esc(c.title || '')}</h2><p style="font-family:${t.fontBody};font-size:1.125rem;color:#6b7280;margin-top:1rem;">${esc(c.subtitle || '')}</p></div><form style="display:flex;flex-direction:column;gap:1rem;">${fields}<button type="submit" style="padding:0.75rem 2rem;background:${t.primary};color:${t.primaryFg};border:none;border-radius:0.5rem;font-weight:500;cursor:pointer;font-size:1rem;">${esc(c.buttonText || '')}</button></form></div></section>`;
}

function renderStats(c: any, t: ThemeVars): string {
  const items = (c.items || []).map((item: any) => `<div style="text-align:center;"><div style="font-family:${t.fontDisplay};font-size:2.5rem;font-weight:700;color:${t.primary};">${esc(item.prefix || '')}${esc(item.value || '')}${esc(item.suffix || '')}</div><div style="font-size:0.875rem;color:#6b7280;margin-top:0.5rem;">${esc(item.label || '')}</div></div>`).join('\n');
  return `<section style="padding:4rem 1.5rem;background:#f9fafb;"><div style="max-width:64rem;margin:0 auto;">${c.title ? `<div style="text-align:center;margin-bottom:3rem;"><h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;margin:0;">${esc(c.title)}</h2>${c.subtitle ? `<p style="color:#6b7280;margin-top:0.75rem;">${esc(c.subtitle)}</p>` : ''}</div>` : ''}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:2rem;">${items}</div></div></section>`;
}

function renderLogoBar(c: any, t: ThemeVars): string {
  const logos = (c.logos || []).map((l: any) => {
    if (l.imageUrl) {
      return `<div style="display:flex;align-items:center;justify-content:center;height:4rem;padding:0 1.5rem;"><img src="${esc(l.imageUrl)}" alt="${esc(l.name || '')}" style="max-height:2.5rem;max-width:7.5rem;object-fit:contain;opacity:0.5;filter:grayscale(1);" /></div>`;
    }
    return `<div style="display:flex;align-items:center;justify-content:center;height:4rem;padding:0 1.5rem;color:#9ca3af;font-size:0.875rem;font-weight:500;">${esc(l.name || '')}</div>`;
  }).join('\n');
  return `<section style="padding:3rem 1.5rem;background:#fafafa;"><div style="max-width:64rem;margin:0 auto;">${c.title ? `<p style="text-align:center;font-size:0.875rem;color:#9ca3af;margin-bottom:2rem;text-transform:uppercase;letter-spacing:0.05em;font-weight:500;">${esc(c.title)}</p>` : ''}<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2rem;">${logos}</div></div></section>`;
}

function brandedErrorPage(icon: string, title: string, message: string, btnText: string, btnHref: string): string {
  return `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — SeMarketize</title><style>*{margin:0;padding:0;box-sizing:border-box}body{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;background:linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#0f172a 100%);color:#e2e8f0;padding:2rem;text-align:center}.card{background:rgba(30,41,59,.6);backdrop-filter:blur(12px);border:1px solid rgba(148,163,184,.15);border-radius:1.25rem;padding:3rem 2.5rem;max-width:480px;width:100%;box-shadow:0 25px 50px -12px rgba(0,0,0,.5)}.icon-wrap{width:5rem;height:5rem;margin:0 auto 1.5rem;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:flex;align-items:center;justify-content:center;box-shadow:0 0 30px rgba(99,102,241,.3)}.icon-wrap svg{width:2.5rem;height:2.5rem;stroke:#fff;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}h1{font-size:1.5rem;font-weight:700;margin-bottom:.75rem;color:#f1f5f9}p{font-size:1rem;line-height:1.6;color:#94a3b8;margin-bottom:2rem}.btn{display:inline-block;padding:.75rem 2rem;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;border-radius:.625rem;font-weight:600;font-size:.9375rem;transition:transform .2s,box-shadow .2s;box-shadow:0 4px 15px rgba(99,102,241,.3)}.btn:hover{transform:translateY(-2px);box-shadow:0 8px 25px rgba(99,102,241,.4)}.footer{margin-top:3rem;font-size:.75rem;color:#475569}@media(max-width:480px){.card{padding:2rem 1.5rem}h1{font-size:1.25rem}}</style></head><body><div class="card"><div class="icon-wrap">${icon}</div><h1>${esc(title)}</h1><p>${message}</p><a href="${esc(btnHref)}" class="btn">${esc(btnText)}</a></div><p class="footer">© ${new Date().getFullYear()} SeMarketize — Crie páginas que convertem</p></body></html>`;
}

function renderSection(section: any, t: ThemeVars): string {
  if (!section.visible) return '';
  let html = '';
  switch (section.type) {
    case 'navbar': html = renderNavbar(section.content, t); break;
    case 'hero': html = renderHero(section.content, t); break;
    case 'features': html = renderFeatures(section.content, t); break;
    case 'cta': html = renderCta(section.content, t); break;
    case 'testimonials': html = renderTestimonials(section.content, t); break;
    case 'faq': html = renderFaq(section.content, t); break;
    case 'footer': html = renderFooter(section.content, t); break;
    case 'pricing': html = renderPricing(section.content, t); break;
    case 'contact': html = renderContact(section.content, t); break;
    case 'stats': html = renderStats(section.content, t); break;
    case 'logobar': html = renderLogoBar(section.content, t); break;
    default: return '';
  }
  const s = section.style;
  if (s?.backgroundColor || s?.paddingY !== undefined || s?.anchorId) {
    const styles: string[] = [];
    const bg = safeCssColor(s.backgroundColor);
    if (bg) styles.push(`background-color:${bg}`);
    if (typeof s.paddingY === 'number' && isFinite(s.paddingY)) {
      const py = Math.max(0, Math.min(500, Math.floor(s.paddingY)));
      styles.push(`padding-top:${py}px;padding-bottom:${py}px`);
    }
    const id = s.anchorId ? ` id="${esc(s.anchorId)}"` : '';
    html = `<div${id} style="${styles.join(';')}">${html}</div>`;
  }
  return html;
}

function buildFullHtml(title: string, sections: any[], theme: PageTheme): string {
  const t = getThemeVars(theme);
  const body = sections.map((s: any) => renderSection(s, t)).filter(Boolean).join('\n');

  const fontLinks: string[] = [];
  if (theme.fonts === 'modern' || theme.fonts === 'classic') {
    fontLinks.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">');
  }
  if (theme.fonts === 'bold') {
    fontLinks.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">');
  }

  const safeId = /^[a-zA-Z0-9\-_]+$/;
  const seo = theme.seo;
  const fbId = seo?.facebookPixelId && safeId.test(seo.facebookPixelId) ? seo.facebookPixelId : '';
  const gaId = seo?.googleAnalyticsId && safeId.test(seo.googleAnalyticsId) ? seo.googleAnalyticsId : '';
  const gtmId = seo?.gtmId && safeId.test(seo.gtmId) ? seo.gtmId : '';

  const fbHeadScript = fbId ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${fbId}');fbq('track','PageView');</script>` : '';
  const fbNoscript = fbId ? `<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${fbId}&ev=PageView&noscript=1"/></noscript>` : '';
  const gaHeadScript = gaId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');</script>` : '';
  const gtmHeadScript = gtmId ? `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');</script>` : '';
  const gtmNoscript = gtmId ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` : '';

  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(seo?.metaTitle || title)}</title>
  ${seo?.metaDescription ? `<meta name="description" content="${esc(seo.metaDescription)}">` : ''}
  ${seo?.metaTitle ? `<meta property="og:title" content="${esc(seo.metaTitle)}">` : ''}
  ${seo?.metaDescription ? `<meta property="og:description" content="${esc(seo.metaDescription)}">` : ''}
  ${seo?.ogImage ? `<meta property="og:image" content="${esc(seo.ogImage)}">` : ''}
  ${fontLinks.join('\n  ')}${fbHeadScript}${gaHeadScript}${gtmHeadScript}
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: ${t.fontBody}; color: #111; -webkit-font-smoothing: antialiased; }
    img { max-width: 100%; height: auto; }
    details > summary::-webkit-details-marker { display: none; }
    @media (max-width: 768px) {
      h1 { font-size: 2rem !important; }
      h2 { font-size: 1.5rem !important; }
      section { padding: 3rem 1rem !important; }
    }
  </style>
</head>
<body>${gtmNoscript}${fbNoscript}
${body}
</body>
</html>`;
}

// Fire-and-forget page view tracking
async function trackView(supabase: any, pageId: string, referrer: string | null, req: Request) {
  try {
    const country = req.headers.get('cf-ipcountry') || req.headers.get('x-country') || null;
    await supabase.from('page_views').insert({ page_id: pageId, referrer, country });
  } catch { /* silent */ }
}

// Helper: merge CORS + security headers for HTML responses
function htmlHeaders(seo?: any, extra?: Record<string, string>): Record<string, string> {
  return { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8', ...getPageSecurityHeaders(seo), ...extra };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const hostname = url.searchParams.get('hostname') || req.headers.get('x-forwarded-host') || ''
    const path = url.searchParams.get('path') || '/'

    console.log(`[serve-page] hostname=${hostname} path=${path}`)

    if (!hostname) {
      return new Response(JSON.stringify({ error: 'Missing hostname parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Look up domain → user_id
    const { data: domainRecord, error: domainErr } = await supabase
      .from('custom_domains')
      .select('user_id, status, page_id')
      .eq('domain', hostname)
      .single()

    if (domainErr || !domainRecord) {
      const globeIcon = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
      return new Response(brandedErrorPage(globeIcon, 'Domínio não encontrado', `O domínio <strong style="color:#e2e8f0">${esc(hostname)}</strong> não está configurado na nossa plataforma.`, 'Ir para SeMarketize', 'https://semarketize.com'), {
        status: 404,
        headers: htmlHeaders(),
      })
    }

    const userId = domainRecord.user_id

    // Clean slug from path
    const slug = path.replace(/^\/+/, '').replace(/\/+$/, '')

    if (!slug || slug === '') {
      // Root path: serve the selected root page or show error
      if (!domainRecord.page_id) {
        // Check if user has any published pages at all
        const { data: anyPages } = await supabase
          .from('pages')
          .select('id')
          .eq('user_id', userId)
          .eq('status', 'published')
          .limit(1)

        const pageIcon = '<svg viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>';
        
        if (!anyPages || anyPages.length === 0) {
          return new Response(brandedErrorPage(pageIcon, 'Domínio sem páginas publicadas', 'Este domínio ainda não possui páginas publicadas. O proprietário precisa publicar uma página e selecioná-la como página inicial para que o conteúdo fique disponível.', 'Ir para SeMarketize', 'https://semarketize.com'), {
            status: 404,
            headers: htmlHeaders(),
          })
        }

        return new Response(brandedErrorPage(pageIcon, 'Nenhuma página selecionada', 'Nenhuma página foi selecionada como página inicial deste domínio. O proprietário precisa aceder às definições e escolher uma página raiz.', 'Ir para SeMarketize', 'https://semarketize.com'), {
          status: 404,
          headers: htmlHeaders(),
        })
      }

      // Try static HTML from Storage first
      const { data: staticData } = await supabase.storage
        .from('page-assets')
        .download(`static/${domainRecord.page_id}.html`)

      if (staticData) {
        const staticHtml = await staticData.text()
        console.log(`[serve-page] Serving static HTML for page_id=${domainRecord.page_id}`)
        trackView(supabase, domainRecord.page_id, req.headers.get('referer'), req)
        return new Response(staticHtml, {
          status: 200,
          headers: htmlHeaders(undefined, { 'Cache-Control': 'public, max-age=3600, s-maxage=86400', 'X-Served-By': 'semarketize-static' }),
        })
      }

      // Fallback: dynamic generation
      const { data: rootPage, error: rootErr } = await supabase
        .from('pages')
        .select('title, slug, content, theme, status')
        .eq('id', domainRecord.page_id)
        .eq('status', 'published')
        .single()

      if (rootErr || !rootPage) {
        const pageIcon = '<svg viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>';
        return new Response(brandedErrorPage(pageIcon, 'Página raiz não encontrada', 'A página selecionada como página inicial não existe ou não está publicada.', 'Ir para SeMarketize', 'https://semarketize.com'), {
          status: 404,
          headers: htmlHeaders(),
        })
      }

      const html = buildFullHtml(rootPage.title, rootPage.content as any[], rootPage.theme as PageTheme)
      trackView(supabase, domainRecord.page_id, req.headers.get('referer'), req)
      return new Response(html, {
        status: 200,
        headers: htmlHeaders((rootPage.theme as PageTheme)?.seo, { 'Cache-Control': 'public, max-age=60, s-maxage=300', 'X-Served-By': 'semarketize-serve-page' }),
      })
    }

    // Slug path: look up page first for tracking
    const { data: slugPage, error: slugPageErr } = await supabase
      .from('pages')
      .select('id, title, content, theme, status')
      .eq('user_id', userId)
      .eq('slug', slug)
      .eq('status', 'published')
      .single()

    if (slugPageErr || !slugPage) {
      const searchIcon = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
      return new Response(brandedErrorPage(searchIcon, 'Página não encontrada', `A página <strong style="color:#e2e8f0">/${esc(slug)}</strong> não existe ou não está publicada neste domínio.`, 'Voltar ao início', '/'), {
        status: 404,
        headers: htmlHeaders(),
      })
    }

    // Track the view
    trackView(supabase, slugPage.id, req.headers.get('referer'), req)

    // Try static HTML first
    const { data: staticSlugData } = await supabase.storage
      .from('page-assets')
      .download(`static/slug-${slug}.html`)

    if (staticSlugData) {
      const staticHtml = await staticSlugData.text()
      console.log(`[serve-page] Serving static HTML for slug=${slug}`)
      return new Response(staticHtml, {
        status: 200,
        headers: htmlHeaders(undefined, { 'Cache-Control': 'public, max-age=3600, s-maxage=86400', 'X-Served-By': 'semarketize-static' }),
      })
    }

    // Fallback: dynamic generation
    const html = buildFullHtml(slugPage.title, slugPage.content as any[], slugPage.theme as PageTheme)
    return new Response(html, {
      status: 200,
      headers: htmlHeaders((slugPage.theme as PageTheme)?.seo, { 'Cache-Control': 'public, max-age=60, s-maxage=300', 'X-Served-By': 'semarketize-serve-page' }),
    })
  } catch (err) {
    console.error('[serve-page] error:', err)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
