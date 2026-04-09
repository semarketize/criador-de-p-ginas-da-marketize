import { FeaturesContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ColorControl } from './ColorControl';
import { Label } from '@/components/ui/label';

interface Props {
  content: FeaturesContent;
  onUpdate: (content: FeaturesContent) => void;
}

export function FeaturesStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof FeaturesContent>(key: K, value: FeaturesContent[K]) =>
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
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />

      <div className="space-y-2 border border-border/50 rounded-lg p-3">
        <Label className="text-xs font-semibold text-muted-foreground">Cores dos Itens</Label>
        <div className="grid grid-cols-2 gap-3">
          <ColorControl label="Título do item" value={content.itemTitleColor} defaultValue="#111111" onChange={(v) => set('itemTitleColor', v)} />
          <ColorControl label="Descrição do item" value={content.itemDescColor} defaultValue="#666666" onChange={(v) => set('itemDescColor', v)} />
          <ColorControl label="Cor do ícone" value={content.iconColor} onChange={(v) => set('iconColor', v)} />
          <ColorControl label="Fundo do ícone" value={content.iconBgColor} onChange={(v) => set('iconBgColor', v)} />
        </div>
      </div>
    </div>
  );
}
