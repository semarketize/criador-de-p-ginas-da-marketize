import { NavbarContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { ImageUpload } from '../ImageUpload';
import { TextStyleControls } from './TextStyleControls';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';

interface Props {
  content: NavbarContent;
  onUpdate: (content: NavbarContent) => void;
}

export function NavbarProperties({ content, onUpdate }: Props) {
  const set = <K extends keyof NavbarContent>(key: K, value: NavbarContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-xs">Nome / Logo</Label>
        <Input value={content.logo} onChange={(e) => set('logo', e.target.value)} className="mt-1" />
      </div>

      <div>
        <Label className="text-xs">Imagem do Logo (opcional)</Label>
        <ImageUpload value={content.logoUrl || ''} onChange={(v) => set('logoUrl', v)} />
      </div>

      <div>
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as NavbarContent['variant'])}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="simple">Simples</SelectItem>
            <SelectItem value="centered">Centrado</SelectItem>
            <SelectItem value="minimal">Mínimo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Fixo no topo (sticky)</Label>
        <Switch checked={content.sticky || false} onCheckedChange={(v) => set('sticky', v)} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-medium">Links de Navegação</Label>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => set('links', [...content.links, { label: 'Novo Link', url: '#' }])}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        {content.links.map((link, i) => (
          <div key={i} className="flex gap-1.5 items-start">
            <div className="flex-1 space-y-1">
              <Input
                value={link.label}
                onChange={(e) => {
                  const links = [...content.links];
                  links[i] = { ...links[i], label: e.target.value };
                  set('links', links);
                }}
                placeholder="Texto"
                className="h-8 text-xs"
              />
              <Input
                value={link.url}
                onChange={(e) => {
                  const links = [...content.links];
                  links[i] = { ...links[i], url: e.target.value };
                  set('links', links);
                }}
                placeholder="URL"
                className="h-8 text-xs"
              />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
              onClick={() => set('links', content.links.filter((_, j) => j !== i))}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>

      <div>
        <Label className="text-xs">Texto do Botão CTA</Label>
        <Input value={content.ctaText || ''} onChange={(e) => set('ctaText', e.target.value)} className="mt-1" />
      </div>
      <div>
        <Label className="text-xs">Link do CTA</Label>
        <Input value={content.ctaLink || ''} onChange={(e) => set('ctaLink', e.target.value)} className="mt-1" />
      </div>

      <Collapsible>
        <CollapsibleTrigger className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground w-full">
          <ChevronDown className="h-3 w-3" /> Personalizar Tipografia
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 space-y-3">
          <TextStyleControls label="Logo" style={content.titleStyle} onChange={(v) => set('titleStyle', v)} />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
