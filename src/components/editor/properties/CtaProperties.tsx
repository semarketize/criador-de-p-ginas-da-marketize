import { CtaContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TextStyleControls } from './TextStyleControls';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Paintbrush } from 'lucide-react';
import { useState } from 'react';

interface Props {
  content: CtaContent;
  onUpdate: (content: CtaContent) => void;
}

export function CtaProperties({ content, onUpdate }: Props) {
  const [showStyle, setShowStyle] = useState(false);
  const set = <K extends keyof CtaContent>(key: K, value: CtaContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Título</Label>
        <Input value={content.title} onChange={(e) => set('title', e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Subtítulo</Label>
        <Textarea value={content.subtitle} onChange={(e) => set('subtitle', e.target.value)} rows={2} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Texto do Botão</Label>
        <Input value={content.buttonText} onChange={(e) => set('buttonText', e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Link do Botão</Label>
        <Input value={content.buttonLink} onChange={(e) => set('buttonLink', e.target.value)} placeholder="https://..." />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as CtaContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="banner">Banner</SelectItem>
            <SelectItem value="card">Cartão</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
            <SelectItem value="gradient">Gradiente</SelectItem>
            <SelectItem value="split-image">Dividido</SelectItem>
            <SelectItem value="floating">Flutuante</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Collapsible open={showStyle} onOpenChange={setShowStyle}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Paintbrush className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Personalizar Tipografia</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${showStyle ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3">
          <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={28} />
          <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={16} />
          <div className="space-y-2 border border-border/50 rounded-lg p-3">
            <Label className="text-xs font-semibold text-muted-foreground">Botão</Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Cor fundo</Label>
                <Input type="color" value={content.buttonStyle?.bgColor || '#3b82f6'} onChange={(e) => set('buttonStyle', { ...content.buttonStyle, bgColor: e.target.value })} className="h-7 w-full p-0.5 cursor-pointer" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Cor texto</Label>
                <Input type="color" value={content.buttonStyle?.textColor || '#ffffff'} onChange={(e) => set('buttonStyle', { ...content.buttonStyle, textColor: e.target.value })} className="h-7 w-full p-0.5 cursor-pointer" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Raio: {content.buttonStyle?.borderRadius ?? 8}px</Label>
              <Slider value={[content.buttonStyle?.borderRadius ?? 8]} onValueChange={([v]) => set('buttonStyle', { ...content.buttonStyle, borderRadius: v })} min={0} max={40} step={2} />
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
