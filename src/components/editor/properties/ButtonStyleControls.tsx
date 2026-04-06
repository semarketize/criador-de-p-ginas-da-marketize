import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

interface ButtonStyle {
  bgColor?: string;
  textColor?: string;
  borderRadius?: number;
  fontSize?: number;
}

interface Props {
  label?: string;
  style?: ButtonStyle;
  onChange: (style: ButtonStyle) => void;
  showFontSize?: boolean;
}

export function ButtonStyleControls({ label = 'Botão', style = {}, onChange, showFontSize = false }: Props) {
  const set = (updates: Partial<ButtonStyle>) => onChange({ ...style, ...updates });

  return (
    <div className="space-y-2 border border-border/50 rounded-lg p-3">
      <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Cor fundo</Label>
          <Input
            type="color"
            value={style.bgColor || '#3b82f6'}
            onChange={(e) => set({ bgColor: e.target.value })}
            className="h-7 w-full p-0.5 cursor-pointer"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Cor texto</Label>
          <Input
            type="color"
            value={style.textColor || '#ffffff'}
            onChange={(e) => set({ textColor: e.target.value })}
            className="h-7 w-full p-0.5 cursor-pointer"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground">Raio de borda: {style.borderRadius ?? 8}px</Label>
        <Slider
          value={[style.borderRadius ?? 8]}
          onValueChange={([v]) => set({ borderRadius: v })}
          min={0}
          max={40}
          step={2}
        />
      </div>
      {showFontSize && (
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Tamanho: {style.fontSize ?? 14}px</Label>
          <Slider
            value={[style.fontSize ?? 14]}
            onValueChange={([v]) => set({ fontSize: v })}
            min={10}
            max={24}
            step={1}
          />
        </div>
      )}
    </div>
  );
}
