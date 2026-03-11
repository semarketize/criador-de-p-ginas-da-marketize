import { Section, PageTheme, HeroContent, FeaturesContent, CtaContent, TestimonialsContent, FaqContent, FooterContent } from '@/types/editor';

interface ThemeVars {
  primary: string;
  primaryFg: string;
  accent: string;
  fontDisplay: string;
  fontBody: string;
}

function getThemeVars(theme: PageTheme): ThemeVars {
  const palettes: Record<PageTheme['palette'], { primary: string; primaryFg: string; accent: string }> = {
    slate: { primary: 'hsl(220,20%,10%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(220,90%,55%)' },
    blue: { primary: 'hsl(220,90%,50%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(200,90%,55%)' },
    emerald: { primary: 'hsl(160,70%,40%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(140,60%,45%)' },
    violet: { primary: 'hsl(270,70%,55%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(290,60%,50%)' },
    rose: { primary: 'hsl(350,70%,55%)', primaryFg: 'hsl(0,0%,100%)', accent: 'hsl(330,60%,50%)' },
  };
  const fonts: Record<PageTheme['fonts'], { display: string; body: string }> = {
    modern: { display: "'Figtree', sans-serif", body: "'Figtree', sans-serif" },
    classic: { display: "Georgia, 'Times New Roman', serif", body: "'Figtree', sans-serif" },
    bold: { display: "'Sora', sans-serif", body: "'Figtree', sans-serif" },
  };
  const p = palettes[theme.palette];
  const f = fonts[theme.fonts];
  return { ...p, fontDisplay: f.display, fontBody: f.body };
}

const SVG_ICONS: Record<string, string> = {
  Zap: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg>',
  Shield: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>',
  TrendingUp: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
  Star: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  Heart: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  Globe: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
};

function renderHero(c: HeroContent, t: ThemeVars): string {
  const imageHtml = c.imageUrl
    ? `<div style="flex:1;min-width:300px;"><img src="${esc(c.imageUrl)}" alt="" style="width:100%;border-radius:0.75rem;object-fit:cover;aspect-ratio:4/3;" /></div>`
    : '';
  const layout = c.imageUrl ? 'display:flex;flex-wrap:wrap;gap:3rem;align-items:center;' : '';
  const textAlign = c.imageUrl ? '' : 'text-align:center;';

  return `<section style="padding:5rem 1.5rem;">
  <div style="max-width:72rem;margin:0 auto;${layout}">
    <div style="flex:1;min-width:300px;${textAlign}">
      <h1 style="font-family:${t.fontDisplay};font-size:3rem;font-weight:700;line-height:1.1;margin:0;">${esc(c.title)}</h1>
      <p style="font-family:${t.fontBody};font-size:1.25rem;color:#6b7280;margin-top:1.5rem;${c.imageUrl ? '' : 'max-width:42rem;margin-left:auto;margin-right:auto;'}">${esc(c.subtitle)}</p>
      <div style="margin-top:2.5rem;">
        <a href="${esc(c.ctaLink)}" style="display:inline-block;padding:0.75rem 2rem;background:${t.primary};color:${t.primaryFg};font-family:${t.fontBody};font-weight:500;border-radius:0.5rem;text-decoration:none;font-size:1rem;">${esc(c.ctaText)}</a>
      </div>
    </div>
    ${imageHtml}
  </div>
</section>`;
}

function renderFeatures(c: FeaturesContent, t: ThemeVars): string {
  const items = c.items.map(item => {
    const icon = SVG_ICONS[item.icon] || SVG_ICONS.Zap;
    return `<div style="text-align:center;">
      <div style="display:inline-flex;align-items:center;justify-content:center;width:3rem;height:3rem;border-radius:0.75rem;background:${t.primary}15;color:${t.primary};margin-bottom:1rem;">${icon}</div>
      <h3 style="font-family:${t.fontDisplay};font-size:1.125rem;font-weight:600;margin:0;">${esc(item.title)}</h3>
      <p style="font-family:${t.fontBody};font-size:0.875rem;color:#6b7280;margin-top:0.5rem;">${esc(item.description)}</p>
    </div>`;
  }).join('\n');

  return `<section style="padding:5rem 1.5rem;background:#f9fafb;">
  <div style="max-width:64rem;margin:0 auto;">
    <div style="text-align:center;margin-bottom:3.5rem;">
      <h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;margin:0;">${esc(c.title)}</h2>
      <p style="font-family:${t.fontBody};font-size:1.125rem;color:#6b7280;margin-top:1rem;max-width:42rem;margin-left:auto;margin-right:auto;">${esc(c.subtitle)}</p>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:2rem;">${items}</div>
  </div>
</section>`;
}

function renderCta(c: CtaContent, t: ThemeVars): string {
  return `<section style="padding:5rem 1.5rem;">
  <div style="max-width:48rem;margin:0 auto;text-align:center;background:${t.primary};border-radius:1rem;padding:3rem 2rem;">
    <h2 style="font-family:${t.fontDisplay};font-size:1.875rem;font-weight:700;color:${t.primaryFg};margin:0;">${esc(c.title)}</h2>
    <p style="font-family:${t.fontBody};font-size:1.125rem;color:${t.primaryFg};opacity:0.8;margin-top:1rem;">${esc(c.subtitle)}</p>
    <div style="margin-top:2rem;">
      <a href="${esc(c.buttonLink)}" style="display:inline-block;padding:0.75rem 2rem;background:#fff;color:#111;font-weight:500;border-radius:0.5rem;text-decoration:none;">${esc(c.buttonText)}</a>
    </div>
  </div>
</section>`;
}

function renderTestimonials(c: TestimonialsContent, t: ThemeVars): string {
  const items = c.items.map(item => `<div style="background:#fff;border-radius:0.75rem;padding:1.5rem;border:1px solid #e5e7eb;">
    <p style="font-family:${t.fontBody};font-style:italic;margin:0;">"${esc(item.quote)}"</p>
    <div style="display:flex;align-items:center;gap:0.75rem;margin-top:1rem;">
      <div style="width:2.5rem;height:2.5rem;border-radius:50%;background:${t.primary}15;color:${t.primary};display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.875rem;">${esc(item.author.charAt(0))}</div>
      <div>
        <p style="margin:0;font-weight:600;font-size:0.875rem;">${esc(item.author)}</p>
        <p style="margin:0;font-size:0.75rem;color:#6b7280;">${esc(item.role)}</p>
      </div>
    </div>
  </div>`).join('\n');

  return `<section style="padding:5rem 1.5rem;background:#f9fafb;">
  <div style="max-width:64rem;margin:0 auto;">
    <h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;text-align:center;margin:0 0 3.5rem 0;">${esc(c.title)}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;">${items}</div>
  </div>
</section>`;
}

function renderFaq(c: FaqContent, t: ThemeVars): string {
  const items = c.items.map(item => `<details style="border-bottom:1px solid #e5e7eb;padding:1rem 0;">
    <summary style="font-family:${t.fontDisplay};font-weight:600;cursor:pointer;list-style:none;font-size:1rem;">${esc(item.question)}</summary>
    <p style="font-family:${t.fontBody};color:#6b7280;margin-top:0.75rem;font-size:0.9375rem;">${esc(item.answer)}</p>
  </details>`).join('\n');

  return `<section style="padding:5rem 1.5rem;">
  <div style="max-width:48rem;margin:0 auto;">
    <h2 style="font-family:${t.fontDisplay};font-size:2rem;font-weight:700;text-align:center;margin:0 0 3.5rem 0;">${esc(c.title)}</h2>
    ${items}
  </div>
</section>`;
}

function renderFooter(c: FooterContent, t: ThemeVars): string {
  const links = c.links.map(l => `<a href="${esc(l.url)}" style="color:rgba(255,255,255,0.7);text-decoration:none;font-size:0.875rem;">${esc(l.label)}</a>`).join('\n      ');
  return `<footer style="padding:3rem 1.5rem;background:#111;color:#fff;">
  <div style="max-width:64rem;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:2rem;">
    <div>
      <h3 style="font-family:${t.fontDisplay};font-weight:700;font-size:1.125rem;margin:0;">${esc(c.companyName)}</h3>
      <p style="font-size:0.875rem;opacity:0.7;margin-top:0.5rem;max-width:20rem;">${esc(c.description)}</p>
    </div>
    <div style="display:flex;gap:1.5rem;">
      ${links}
    </div>
  </div>
  <div style="max-width:64rem;margin:2rem auto 0;border-top:1px solid rgba(255,255,255,0.1);padding-top:2rem;text-align:center;font-size:0.75rem;opacity:0.5;">
    © ${new Date().getFullYear()} ${esc(c.companyName)}. Todos os direitos reservados.
  </div>
</footer>`;
}

function esc(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderSection(section: Section, t: ThemeVars): string {
  if (!section.visible) return '';

  let html = '';
  switch (section.type) {
    case 'hero': html = renderHero(section.content as HeroContent, t); break;
    case 'features': html = renderFeatures(section.content as FeaturesContent, t); break;
    case 'cta': html = renderCta(section.content as CtaContent, t); break;
    case 'testimonials': html = renderTestimonials(section.content as TestimonialsContent, t); break;
    case 'faq': html = renderFaq(section.content as FaqContent, t); break;
    case 'footer': html = renderFooter(section.content as FooterContent, t); break;
    default: return '';
  }

  // Apply style overrides
  const s = section.style;
  if (s?.backgroundColor || s?.paddingY !== undefined || s?.anchorId) {
    const styles: string[] = [];
    if (s.backgroundColor) styles.push(`background-color:${s.backgroundColor}`);
    if (s.paddingY !== undefined) styles.push(`padding-top:${s.paddingY}px;padding-bottom:${s.paddingY}px`);
    const id = s.anchorId ? ` id="${esc(s.anchorId)}"` : '';
    html = `<div${id} style="${styles.join(';')}">${html}</div>`;
  }

  return html;
}

export function exportPageToHtml(title: string, sections: Section[], theme: PageTheme): string {
  const t = getThemeVars(theme);
  const body = sections.map(s => renderSection(s, t)).filter(Boolean).join('\n');

  const fontLinks: string[] = [];
  if (theme.fonts === 'modern' || theme.fonts === 'classic') {
    fontLinks.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">');
  }
  if (theme.fonts === 'bold') {
    fontLinks.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">');
  }

  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  ${fontLinks.join('\n  ')}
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
<body>
${body}
</body>
</html>`;
}

export function downloadHtml(title: string, sections: Section[], theme: PageTheme) {
  const html = exportPageToHtml(title, sections, theme);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/\s+/g, '-') || 'pagina'}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
