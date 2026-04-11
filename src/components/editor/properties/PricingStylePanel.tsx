import { PricingContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ButtonStyleControls } from './ButtonStyleControls';
import { BackgroundControl } from './BackgroundControl';

interface Props {
  content: PricingContent;
  onUpdate: (content: PricingContent) => void;
}

export function PricingStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof PricingContent>(key: K, value: PricingContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <BackgroundControl
        content={content}
        onUpdate={(partial) => onUpdate({ ...content, ...partial })}
      />
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
      <ButtonStyleControls label="Botões dos Planos" style={content.buttonStyle} onChange={(s) => set('buttonStyle', s)} />
    </div>
  );
}
