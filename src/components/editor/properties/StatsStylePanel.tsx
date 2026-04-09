import { StatsContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ColorControl } from './ColorControl';
import { Label } from '@/components/ui/label';

interface Props {
  content: StatsContent;
  onUpdate: (content: StatsContent) => void;
}

export function StatsStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof StatsContent>(key: K, value: StatsContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <div className="space-y-2 border border-border/50 rounded-lg p-3">
        <Label className="text-xs font-semibold text-muted-foreground">Cores da Secção</Label>
        <div className="grid grid-cols-2 gap-3">
          <ColorControl label="Cor de fundo" value={content.bgColor} onChange={(v) => set('bgColor', v)} />
          <ColorControl label="Cor do texto" value={content.textColor} onChange={(v) => set('textColor', v)} />
        </div>
      </div>
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={30} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={16} />

      <div className="space-y-2 border border-border/50 rounded-lg p-3">
        <Label className="text-xs font-semibold text-muted-foreground">Cores dos Valores</Label>
        <div className="grid grid-cols-2 gap-3">
          <ColorControl label="Valor numérico" value={content.valueColor} onChange={(v) => set('valueColor', v)} />
          <ColorControl label="Label" value={content.labelColor} defaultValue="#666666" onChange={(v) => set('labelColor', v)} />
        </div>
      </div>
    </div>
  );
}
