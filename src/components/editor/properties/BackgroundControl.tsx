import { SectionBgStyle } from '@/types/editor';
import { ColorControl } from './ColorControl';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

interface Props {
  content: SectionBgStyle;
  onUpdate: (partial: Partial<SectionBgStyle>) => void;
  defaultBgColor?: string;
  defaultTextColor?: string;
  showTextColor?: boolean;
}

export function BackgroundControl({ content, onUpdate, defaultBgColor, defaultTextColor, showTextColor = true }: Props) {
  const opacity = content.bgOpacity ?? 100;
  const gradientEnabled = content.bgGradientEnabled ?? false;

  return (
    <div className="space-y-3 border border-border/50 rounded-lg p-3">
      <Label className="text-xs font-semibold text-muted-foreground">Fundo da Secção</Label>

      <div className="grid grid-cols-2 gap-3">
        <ColorControl
          label="Cor de fundo"
          value={content.bgColor}
          defaultValue={defaultBgColor}
          onChange={(v) => onUpdate({ bgColor: v })}
        />
        {showTextColor && (
          <ColorControl
            label="Cor do texto"
            value={content.textColor}
            defaultValue={defaultTextColor}
            onChange={(v) => onUpdate({ textColor: v })}
          />
        )}
      </div>

      {/* Opacity */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] text-muted-foreground">Opacidade</Label>
          <span className="text-[10px] text-muted-foreground tabular-nums">{opacity}%</span>
        </div>
        <Slider
          min={0}
          max={100}
          step={1}
          value={[opacity]}
          onValueChange={([v]) => onUpdate({ bgOpacity: v })}
          className="h-5"
        />
      </div>

      {/* Gradient toggle */}
      <div className="flex items-center justify-between">
        <Label className="text-[10px] text-muted-foreground">Gradiente</Label>
        <Switch
          checked={gradientEnabled}
          onCheckedChange={(v) => onUpdate({ bgGradientEnabled: v })}
          className="h-4 w-7"
        />
      </div>

      {gradientEnabled && (
        <div className="space-y-2 pl-1 border-l-2 border-primary/20 ml-1">
          <div className="grid grid-cols-2 gap-3">
            <ColorControl
              label="De"
              value={content.bgGradientFrom}
              defaultValue={content.bgColor || defaultBgColor || '#000000'}
              onChange={(v) => onUpdate({ bgGradientFrom: v })}
            />
            <ColorControl
              label="Para"
              value={content.bgGradientTo}
              defaultValue="#ffffff"
              onChange={(v) => onUpdate({ bgGradientTo: v })}
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] text-muted-foreground">Direção</Label>
              <span className="text-[10px] text-muted-foreground tabular-nums">{content.bgGradientDirection ?? 135}°</span>
            </div>
            <Slider
              min={0}
              max={360}
              step={1}
              value={[content.bgGradientDirection ?? 135]}
              onValueChange={([v]) => onUpdate({ bgGradientDirection: v })}
              className="h-5"
            />
          </div>
        </div>
      )}
    </div>
  );
}
