import { PageTheme, PALETTE_COLORS } from '@/types/editor';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Palette, Check, Type } from 'lucide-react';

const FONT_OPTIONS: { key: PageTheme['fonts']; display: string; body: string; name: string }[] = [
  { key: 'modern', display: "'Figtree', sans-serif", body: "'Figtree', sans-serif", name: 'Moderno' },
  { key: 'classic', display: "'Georgia', serif", body: "'Figtree', sans-serif", name: 'Clássico' },
  { key: 'bold', display: "'Sora', sans-serif", body: "'Figtree', sans-serif", name: 'Ousado' },
];

interface Props {
  theme: PageTheme;
  onChange: (theme: PageTheme) => void;
}

export function ThemeSelector({ theme, onChange }: Props) {
  const palettes = Object.entries(PALETTE_COLORS) as [PageTheme['palette'], typeof PALETTE_COLORS[PageTheme['palette']]][];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
          <Palette className="h-3.5 w-3.5" />
          Tema
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0" style={{ borderRadius: 'var(--pf-radius-card)' }}>
        {/* Palettes */}
        <div className="p-3 border-b border-border">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Paleta de Cores</p>
          <div className="space-y-1">
            {palettes.map(([key, palette]) => (
              <button
                key={key}
                onClick={() => onChange({ ...theme, palette: key })}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors ${
                  theme.palette === key ? 'bg-primary/8 ring-1 ring-primary/20' : 'hover:bg-muted/60'
                }`}
              >
                <div className="flex gap-1">
                  <div className="w-5 h-5 rounded-full border border-border/50" style={{ background: palette.primary }} />
                  <div className="w-5 h-5 rounded-full border border-border/50" style={{ background: palette.accent }} />
                </div>
                <span className="text-sm text-foreground flex-1">{palette.name}</span>
                {theme.palette === key && <Check className="h-3.5 w-3.5 text-primary" />}
              </button>
            ))}
          </div>
        </div>

        {/* Fonts */}
        <div className="p-3">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Tipografia</p>
          <div className="space-y-1">
            {FONT_OPTIONS.map((font) => (
              <button
                key={font.key}
                onClick={() => onChange({ ...theme, fonts: font.key })}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors ${
                  theme.fonts === font.key ? 'bg-primary/8 ring-1 ring-primary/20' : 'hover:bg-muted/60'
                }`}
              >
                <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                  <span style={{ fontFamily: font.display }} className="text-sm font-bold text-foreground">Aa</span>
                </div>
                <div className="flex-1">
                  <span className="text-sm text-foreground">{font.name}</span>
                  <p className="text-[10px] text-muted-foreground" style={{ fontFamily: font.display }}>
                    {font.key === 'modern' ? 'Figtree' : font.key === 'classic' ? 'Georgia + Figtree' : 'Sora + Figtree'}
                  </p>
                </div>
                {theme.fonts === font.key && <Check className="h-3.5 w-3.5 text-primary" />}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Returns CSS variables for a given theme to apply on the canvas */
export function getThemeCSSVars(theme: PageTheme): React.CSSProperties {
  const paletteVars: Record<PageTheme['palette'], { primary: string; primaryFg: string; accent: string }> = {
    slate: { primary: '220 20% 10%', primaryFg: '0 0% 100%', accent: '220 90% 55%' },
    blue: { primary: '220 90% 50%', primaryFg: '0 0% 100%', accent: '200 90% 55%' },
    emerald: { primary: '160 70% 40%', primaryFg: '0 0% 100%', accent: '140 60% 45%' },
    violet: { primary: '270 70% 55%', primaryFg: '0 0% 100%', accent: '290 60% 50%' },
    rose: { primary: '350 70% 55%', primaryFg: '0 0% 100%', accent: '330 60% 50%' },
  };

  const fontVars: Record<PageTheme['fonts'], { display: string; body: string }> = {
    modern: { display: "'Figtree', sans-serif", body: "'Figtree', sans-serif" },
    classic: { display: "'Georgia', 'Times New Roman', serif", body: "'Figtree', sans-serif" },
    bold: { display: "'Sora', sans-serif", body: "'Figtree', sans-serif" },
  };

  const p = paletteVars[theme.palette];
  const f = fontVars[theme.fonts];

  return {
    '--theme-primary': p.primary,
    '--theme-primary-fg': p.primaryFg,
    '--theme-accent': p.accent,
    '--theme-font-display': f.display,
    '--theme-font-body': f.body,
  } as React.CSSProperties;
}
