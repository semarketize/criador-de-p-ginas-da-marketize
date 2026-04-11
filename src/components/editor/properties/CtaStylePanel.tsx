import { CtaContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ButtonStyleControls } from './ButtonStyleControls';
import { BackgroundControl } from './BackgroundControl';

interface Props {
  content: CtaContent;
  onUpdate: (content: CtaContent) => void;
}

export function CtaStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof CtaContent>(key: K, value: CtaContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <BackgroundControl
        content={content}
        onUpdate={(partial) => onUpdate({ ...content, ...partial })}
      />
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={28} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={16} />
      <ButtonStyleControls label="Botão" style={content.buttonStyle} onChange={(s) => set('buttonStyle', s)} />
    </div>
  );
}
