import { FaqContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { BackgroundControl } from './BackgroundControl';

interface Props {
  content: FaqContent;
  onUpdate: (content: FaqContent) => void;
}

export function FaqStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof FaqContent>(key: K, value: FaqContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <BackgroundControl
        content={content}
        onUpdate={(partial) => onUpdate({ ...content, ...partial })}
      />
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
    </div>
  );
}
