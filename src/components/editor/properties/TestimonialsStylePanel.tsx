import { TestimonialsContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ColorControl } from './ColorControl';
import { Label } from '@/components/ui/label';

interface Props {
  content: TestimonialsContent;
  onUpdate: (content: TestimonialsContent) => void;
}

export function TestimonialsStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof TestimonialsContent>(key: K, value: TestimonialsContent[K]) =>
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

      <div className="space-y-2 border border-border/50 rounded-lg p-3">
        <Label className="text-xs font-semibold text-muted-foreground">Cores dos Cards</Label>
        <div className="grid grid-cols-2 gap-3">
          <ColorControl label="Texto da citação" value={content.quoteColor} defaultValue="#333333" onChange={(v) => set('quoteColor', v)} />
          <ColorControl label="Nome do autor" value={content.authorColor} defaultValue="#111111" onChange={(v) => set('authorColor', v)} />
          <ColorControl label="Fundo do card" value={content.cardBgColor} defaultValue="#ffffff" onChange={(v) => set('cardBgColor', v)} />
        </div>
      </div>
    </div>
  );
}
