import { FooterContent } from '@/types/editor';
import { TextStyleControls } from './TextStyleControls';
import { ColorControl } from './ColorControl';
import { BackgroundControl } from './BackgroundControl';

interface Props {
  content: FooterContent;
  onUpdate: (content: FooterContent) => void;
}

export function FooterStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof FooterContent>(key: K, value: FooterContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <BackgroundControl
        content={content}
        onUpdate={(partial) => onUpdate({ ...content, ...partial })}
        defaultBgColor="#1a1a1a"
        defaultTextColor="#ffffff"
      />
      <div className="space-y-2 border border-border/50 rounded-lg p-3">
        <ColorControl label="Cor dos links" value={content.linkColor} defaultValue="#cccccc" onChange={(v) => set('linkColor', v)} />
      </div>
      <TextStyleControls label="Nome Empresa" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={18} />
      <TextStyleControls label="Descrição" style={content.descriptionStyle} onChange={(s) => set('descriptionStyle', s)} defaultFontSize={14} />
    </div>
  );
}
