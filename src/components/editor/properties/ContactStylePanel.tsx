import { ContactContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ButtonStyleControls } from './ButtonStyleControls';

interface Props {
  content: ContactContent;
  onUpdate: (content: ContactContent) => void;
}

export function ContactStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof ContactContent>(key: K, value: ContactContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
      <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
      <ButtonStyleControls label="Botão" style={content.buttonStyle} onChange={(s) => set('buttonStyle', s)} />
    </div>
  );
}
