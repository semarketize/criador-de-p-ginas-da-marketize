import { FooterContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';

interface Props {
  content: FooterContent;
  onUpdate: (content: FooterContent) => void;
}

export function FooterStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof FooterContent>(key: K, value: FooterContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <TextStyleControls label="Nome Empresa" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={18} />
      <TextStyleControls label="Descrição" style={content.descriptionStyle} onChange={(s) => set('descriptionStyle', s)} defaultFontSize={14} />
    </div>
  );
}
