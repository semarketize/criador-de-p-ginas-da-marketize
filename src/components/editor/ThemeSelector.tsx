import { PageTheme, PALETTE_COLORS } from '@/types/editor';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Palette, Check, Type } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
  const palettes = Object.entries(PALETTE_COLORS).filter(([k]) => k !== 'custom') as [PageTheme['palette'], typeof PALETTE_COLORS[PageTheme['palette']]][];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" style={{ borderRadius: 'var(--pf-radius-ui)' }}>
          <Palette className="h-3.5 w-3.5" />
          Tema
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0 max-h-[480px] overflow-y-auto" style={{ borderRadius: 'var(--pf-radius-card)' }}>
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

            {/* Custom palette option */}
            <button
              onClick={() => onChange({ ...theme, palette: 'custom', customPrimary: theme.customPrimary || '#3b82f6', customAccent: theme.customAccent || '#06b6d4' })}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-left transition-colors ${
                theme.palette === 'custom' ? 'bg-primary/8 ring-1 ring-primary/20' : 'hover:bg-muted/60'
              }`}
            >
              <div className="flex gap-1">
                <div className="w-5 h-5 rounded-full border border-border/50" style={{ background: theme.customPrimary || '#3b82f6' }} />
                <div className="w-5 h-5 rounded-full border border-border/50" style={{ background: theme.customAccent || '#06b6d4' }} />
              </div>
              <span className="text-sm text-foreground flex-1">Personalizado</span>
              {theme.palette === 'custom' && <Check className="h-3.5 w-3.5 text-primary" />}
            </button>

            {theme.palette === 'custom' && (
              <div className="mt-2 p-2.5 rounded-lg border border-border bg-muted/30 space-y-2">
                <div className="flex items-center gap-2">
                  <Label className="text-[11px] w-16">Primária</Label>
                  <Input type="color" value={theme.customPrimary || '#3b82f6'} onChange={(e) => onChange({ ...theme, customPrimary: e.target.value })} className="h-7 w-10 p-0.5 cursor-pointer" />
                  <span className="text-[10px] text-muted-foreground">{theme.customPrimary || '#3b82f6'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Label className="text-[11px] w-16">Destaque</Label>
                  <Input type="color" value={theme.customAccent || '#06b6d4'} onChange={(e) => onChange({ ...theme, customAccent: e.target.value })} className="h-7 w-10 p-0.5 cursor-pointer" />
                  <span className="text-[10px] text-muted-foreground">{theme.customAccent || '#06b6d4'}</span>
                </div>
              </div>
            )}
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

function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/** Returns CSS variables for a given theme to apply on the canvas */
export function getThemeCSSVars(theme: PageTheme): React.CSSProperties {
  const paletteVars: Record<PageTheme['palette'], { primary: string; primaryFg: string; accent: string }> = {
    slate: { primary: '220 20% 10%', primaryFg: '0 0% 100%', accent: '220 90% 55%' },
    blue: { primary: '220 90% 50%', primaryFg: '0 0% 100%', accent: '200 90% 55%' },
    emerald: { primary: '160 70% 40%', primaryFg: '0 0% 100%', accent: '140 60% 45%' },
    violet: { primary: '270 70% 55%', primaryFg: '0 0% 100%', accent: '290 60% 50%' },
    rose: { primary: '350 70% 55%', primaryFg: '0 0% 100%', accent: '330 60% 50%' },
    amber: { primary: '38 92% 50%', primaryFg: '0 0% 100%', accent: '25 95% 53%' },
    cyan: { primary: '185 80% 42%', primaryFg: '0 0% 100%', accent: '170 70% 45%' },
    indigo: { primary: '240 70% 50%', primaryFg: '0 0% 100%', accent: '220 80% 60%' },
    coral: { primary: '16 85% 60%', primaryFg: '0 0% 100%', accent: '350 80% 55%' },
    teal: { primary: '175 70% 35%', primaryFg: '0 0% 100%', accent: '160 65% 40%' },
    crimson: { primary: '0 80% 45%', primaryFg: '0 0% 100%', accent: '15 90% 50%' },
    luxury: { primary: '45 90% 48%', primaryFg: '0 0% 10%', accent: '0 0% 10%' },
    custom: { primary: '220 90% 50%', primaryFg: '0 0% 100%', accent: '200 90% 55%' },
  };

  const fontVars: Record<PageTheme['fonts'], { display: string; body: string }> = {
    modern: { display: "'Figtree', sans-serif", body: "'Figtree', sans-serif" },
    classic: { display: "'Georgia', 'Times New Roman', serif", body: "'Figtree', sans-serif" },
    bold: { display: "'Sora', sans-serif", body: "'Figtree', sans-serif" },
  };

  let p = paletteVars[theme.palette];
  
  // Override with custom colors if palette is custom
  if (theme.palette === 'custom' && theme.customPrimary) {
    const primaryHsl = hexToHsl(theme.customPrimary);
    const accentHsl = theme.customAccent ? hexToHsl(theme.customAccent) : primaryHsl;
    p = { primary: primaryHsl, primaryFg: '0 0% 100%', accent: accentHsl };
  }
  
  const f = fontVars[theme.fonts];

  return {
    '--theme-primary': p.primary,
    '--theme-primary-fg': p.primaryFg,
    '--theme-accent': p.accent,
    '--theme-font-display': f.display,
    '--theme-font-body': f.body,
  } as React.CSSProperties;
}
