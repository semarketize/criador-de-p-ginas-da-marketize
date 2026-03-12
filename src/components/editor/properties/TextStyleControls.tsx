import { TextStyle } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

interface Props {
  label: string;
  style?: TextStyle;
  onChange: (style: TextStyle) => void;
  showFontSize?: boolean;
  showAlign?: boolean;
  defaultFontSize?: number;
}

export function TextStyleControls({ label, style = {}, onChange, showFontSize = true, showAlign = true, defaultFontSize = 16 }: Props) {
  const set = <K extends keyof TextStyle>(key: K, value: TextStyle[K]) =>
    onChange({ ...style, [key]: value });

  return (
    <div className="space-y-2 border border-border/50 rounded-lg p-3">
      <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Cor</Label>
          <div className="flex gap-1">
            <Input
              type="color"
              value={style.color || '#000000'}
              onChange={(e) => set('color', e.target.value)}
              className="h-7 w-10 p-0.5 cursor-pointer"
            />
            <button
              onClick={() => set('color', undefined)}
              className="h-7 px-1.5 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted"
              title="Resetar cor"
            >
              Auto
            </button>
          </div>
        </div>

        {showFontSize && (
          <div className="space-y-1">
            <Label className="text-[10px] text-muted-foreground">Tamanho: {style.fontSize || defaultFontSize}px</Label>
            <Slider
              value={[style.fontSize || defaultFontSize]}
              onValueChange={([v]) => set('fontSize', v)}
              min={10}
              max={80}
              step={1}
            />
          </div>
        )}
      </div>

      {showAlign && (
        <div className="space-y-1">
          <Label className="text-[10px] text-muted-foreground">Alinhamento</Label>
          <div className="flex items-center bg-muted rounded-md p-0.5 w-fit">
            {([
              { v: 'left', icon: AlignLeft },
              { v: 'center', icon: AlignCenter },
              { v: 'right', icon: AlignRight },
            ] as const).map(({ v, icon: Icon }) => (
              <button
                key={v}
                onClick={() => set('align', v)}
                className={`p-1.5 rounded transition-colors ${(style.align || 'center') === v ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
              >
                <Icon className="h-3 w-3" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
