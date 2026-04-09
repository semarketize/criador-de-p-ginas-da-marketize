import { FooterContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ColorControl } from './ColorControl';
import { Label } from '@/components/ui/label';

interface Props {
  content: FooterContent;
  onUpdate: (content: FooterContent) => void;
}

export function FooterStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof FooterContent>(key: K, value: FooterContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <div className="space-y-2 border border-border/50 rounded-lg p-3">
        <Label className="text-xs font-semibold text-muted-foreground">Cores da Secção</Label>
        <div className="grid grid-cols-2 gap-3">
          <ColorControl label="Cor de fundo" value={content.bgColor} defaultValue="#1a1a1a" onChange={(v) => set('bgColor', v)} />
          <ColorControl label="Cor do texto" value={content.textColor} defaultValue="#ffffff" onChange={(v) => set('textColor', v)} />
          <ColorControl label="Cor dos links" value={content.linkColor} defaultValue="#cccccc" onChange={(v) => set('linkColor', v)} />
        </div>
      </div>
      <TextStyleControls label="Nome Empresa" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={18} />
      <TextStyleControls label="Descrição" style={content.descriptionStyle} onChange={(s) => set('descriptionStyle', s)} defaultFontSize={14} />
    </div>
  );
}
