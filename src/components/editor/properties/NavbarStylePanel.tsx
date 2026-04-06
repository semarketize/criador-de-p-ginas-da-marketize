import { NavbarContent } from '@/types/editor';
import { Label } from '@/components/ui/label';
import { TextStyleControls } from './TextStyleControls';
import { ButtonStyleControls } from './ButtonStyleControls';
import { ColorControl } from './ColorControl';

interface Props {
  content: NavbarContent;
  onUpdate: (content: NavbarContent) => void;
}

export function NavbarStylePanel({ content, onUpdate }: Props) {
  const set = <K extends keyof NavbarContent>(key: K, value: NavbarContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <Label className="text-xs font-semibold">Cores da Navbar</Label>
      <div className="grid grid-cols-2 gap-3">
        <ColorControl label="Cor de fundo" value={content.bgColor} defaultValue="#ffffff" onChange={(v) => set('bgColor', v)} />
        <ColorControl label="Cor dos links" value={content.linkColor} defaultValue="#666666" onChange={(v) => set('linkColor', v)} />
        <ColorControl label="Cor hover links" value={content.linkHoverColor} defaultValue="#000000" onChange={(v) => set('linkHoverColor', v)} />
      </div>

      <TextStyleControls label="Logo" style={content.titleStyle} onChange={(v) => set('titleStyle', v)} />

      {content.ctaText && (
        <ButtonStyleControls
          label="Botão CTA"
          style={content.ctaStyle}
          onChange={(v) => set('ctaStyle', v)}
          showFontSize
        />
      )}
    </div>
  );
}
