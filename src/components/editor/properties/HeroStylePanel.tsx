import { HeroContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ButtonStyleControls } from './ButtonStyleControls';
import { ColorControl } from './ColorControl';
import { Label } from '@/components/ui/label';

interface Props {
  content: HeroContent;
  onUpdate: (content: HeroContent) => void;
}

export function HeroStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof HeroContent>(key: K, value: HeroContent[K]) =>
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
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={48} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
      <ButtonStyleControls label="Botão CTA" style={content.ctaStyle} onChange={(s) => set('ctaStyle', s)} showFontSize />
    </div>
  );
}
