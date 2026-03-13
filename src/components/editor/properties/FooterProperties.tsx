import { FooterContent, FooterLink } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, ChevronDown, Paintbrush } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { TextStyleControls } from './TextStyleControls';
import { useState } from 'react';

interface Props {
  content: FooterContent;
  onUpdate: (content: FooterContent) => void;
}

export function FooterProperties({ content, onUpdate }: Props) {
  const [showStyle, setShowStyle] = useState(false);

  const set = <K extends keyof FooterContent>(key: K, value: FooterContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateLink = (index: number, updates: Partial<FooterLink>) => {
    const links = content.links.map((link, i) => i === index ? { ...link, ...updates } : link);
    set('links', links);
  };

  const addLink = () => set('links', [...content.links, { label: 'Novo Link', url: '#' }]);
  const removeLink = (index: number) => set('links', content.links.filter((_, i) => i !== index));

  const updateSocial = (index: number, updates: Partial<{ platform: string; url: string }>) => {
    const socialLinks = content.socialLinks.map((s, i) => i === index ? { ...s, ...updates } : s);
    set('socialLinks', socialLinks);
  };

  const addSocial = () => set('socialLinks', [...content.socialLinks, { platform: 'Facebook', url: '#' }]);
  const removeSocial = (index: number) => set('socialLinks', content.socialLinks.filter((_, i) => i !== index));

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Nome da Empresa</Label>
        <Input value={content.companyName} onChange={(e) => set('companyName', e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Descrição</Label>
        <Textarea value={content.description} onChange={(e) => set('description', e.target.value)} rows={2} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as FooterContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="simple">Simples</SelectItem>
            <SelectItem value="columns">Colunas</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
            <SelectItem value="centered">Centrado</SelectItem>
            <SelectItem value="dark-gradient">Gradiente Escuro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Links */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Links ({content.links.length})</Label>
          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={addLink}>
            <Plus className="h-3 w-3 mr-1" /> Adicionar
          </Button>
        </div>
        {content.links.map((link, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <Input className="h-8 text-xs flex-1" value={link.label} onChange={(e) => updateLink(i, { label: e.target.value })} placeholder="Label" />
            <Input className="h-8 text-xs flex-1" value={link.url} onChange={(e) => updateLink(i, { url: e.target.value })} placeholder="URL" />
            <button onClick={() => removeLink(i)} className="p-1 text-muted-foreground hover:text-destructive shrink-0">
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Social Links */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Redes Sociais ({content.socialLinks.length})</Label>
          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={addSocial}>
            <Plus className="h-3 w-3 mr-1" /> Adicionar
          </Button>
        </div>
        {content.socialLinks.map((social, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <Input className="h-8 text-xs w-24 shrink-0" value={social.platform} onChange={(e) => updateSocial(i, { platform: e.target.value })} placeholder="Plataforma" />
            <Input className="h-8 text-xs flex-1" value={social.url} onChange={(e) => updateSocial(i, { url: e.target.value })} placeholder="URL" />
            <button onClick={() => removeSocial(i)} className="p-1 text-muted-foreground hover:text-destructive shrink-0">
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Typography Controls */}
      <Collapsible open={showStyle} onOpenChange={setShowStyle}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Paintbrush className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Personalizar Tipografia</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${showStyle ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3">
          <TextStyleControls label="Nome Empresa" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={18} />
          <TextStyleControls label="Descrição" style={content.descriptionStyle} onChange={(s) => set('descriptionStyle', s)} defaultFontSize={14} />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
