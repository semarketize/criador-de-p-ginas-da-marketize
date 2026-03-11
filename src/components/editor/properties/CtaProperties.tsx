import { CtaContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  content: CtaContent;
  onUpdate: (content: CtaContent) => void;
}

export function CtaProperties({ content, onUpdate }: Props) {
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
    </div>
  );
}
