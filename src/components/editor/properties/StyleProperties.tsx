import { SectionStyle } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

const BG_PRESETS = [
  { label: 'Padrão', value: '' },
  { label: 'Branco', value: '#ffffff' },
  { label: 'Cinza claro', value: '#f9fafb' },
  { label: 'Cinza', value: '#f3f4f6' },
  { label: 'Escuro', value: '#111827' },
  { label: 'Azul claro', value: '#eff6ff' },
  { label: 'Verde claro', value: '#f0fdf4' },
  { label: 'Violeta claro', value: '#f5f3ff' },
  { label: 'Rosa claro', value: '#fff1f2' },
];

interface Props {
  style: SectionStyle;
  onUpdate: (style: SectionStyle) => void;
}

export function StyleProperties({ style, onUpdate }: Props) {
  const set = <K extends keyof SectionStyle>(key: K, value: SectionStyle[K]) =>
    onUpdate({ ...style, [key]: value });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-xs">Cor de Fundo</Label>
        <div className="grid grid-cols-5 gap-1.5">
          {BG_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => set('backgroundColor', preset.value)}
              className={`h-8 rounded-md border-2 transition-colors ${
                (style.backgroundColor || '') === preset.value ? 'border-primary' : 'border-border'
              }`}
              style={{ backgroundColor: preset.value || 'transparent' }}
              title={preset.label}
            >
              {!preset.value && <span className="text-[10px] text-muted-foreground">Auto</span>}
            </button>
          ))}
        </div>
        <Input
          value={style.backgroundColor || ''}
          onChange={(e) => set('backgroundColor', e.target.value)}
          placeholder="Cor personalizada (hex, rgb...)"
          className="h-8 text-xs"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Espaçamento Vertical: {style.paddingY ?? 80}px</Label>
        <Slider
          value={[style.paddingY ?? 80]}
          onValueChange={([v]) => set('paddingY', v)}
          min={0}
          max={200}
          step={4}
        />
      </div>
    </div>
  );
}
