import { FaqContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';

interface Props {
  content: FaqContent;
  onUpdate: (content: FaqContent) => void;
}

export function FaqStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof FaqContent>(key: K, value: FaqContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
    </div>
  );
}
