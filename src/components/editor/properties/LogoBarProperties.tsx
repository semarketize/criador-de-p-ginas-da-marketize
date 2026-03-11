import { LogoBarContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUpload } from '@/components/editor/ImageUpload';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  content: LogoBarContent;
  onUpdate: (content: LogoBarContent) => void;
}

export function LogoBarProperties({ content, onUpdate }: Props) {
  const set = <K extends keyof LogoBarContent>(key: K, value: LogoBarContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateLogo = (index: number, updates: Partial<LogoBarContent['logos'][0]>) => {
    const logos = content.logos.map((l, i) => i === index ? { ...l, ...updates } : l);
    set('logos', logos);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Título</Label>
        <Input value={content.title} onChange={(e) => set('title', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as LogoBarContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="grid">Grelha</SelectItem>
            <SelectItem value="scroll">Em Linha</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">Logos ({content.logos.length})</Label>
          <Button variant="ghost" size="sm" onClick={() => set('logos', [...content.logos, { name: 'Nova Empresa', imageUrl: '' }])} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" />Adicionar</Button>
        </div>
        {content.logos.map((logo, i) => (
          <div key={i} className="border border-border rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Input value={logo.name} onChange={(e) => updateLogo(i, { name: e.target.value })} placeholder="Nome da empresa" className="h-7 text-xs flex-1" />
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => set('logos', content.logos.filter((_, fi) => fi !== i))}>
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
            <ImageUpload
              value={logo.imageUrl}
              onChange={(url) => updateLogo(i, { imageUrl: url })}
              placeholder="Logo"
              aspectRatio="3/1"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
