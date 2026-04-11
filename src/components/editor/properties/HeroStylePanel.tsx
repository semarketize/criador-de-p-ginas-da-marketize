import { HeroContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ButtonStyleControls } from './ButtonStyleControls';
import { BackgroundControl } from './BackgroundControl';

interface Props {
  content: HeroContent;
  onUpdate: (content: HeroContent) => void;
}

export function HeroStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof HeroContent>(key: K, value: HeroContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <BackgroundControl
        content={content}
        onUpdate={(partial) => onUpdate({ ...content, ...partial })}
      />
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={48} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
      <ButtonStyleControls label="Botão CTA" style={content.ctaStyle} onChange={(s) => set('ctaStyle', s)} showFontSize />
    </div>
  );
}
