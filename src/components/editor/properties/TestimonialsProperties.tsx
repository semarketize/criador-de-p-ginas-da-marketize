import { TestimonialsContent, TestimonialItem } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ChevronDown, Paintbrush } from 'lucide-react';
import { ImageUpload } from '@/components/editor/ImageUpload';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { TextStyleControls } from './TextStyleControls';
import { useState } from 'react';

interface Props {
  content: TestimonialsContent;
  onUpdate: (content: TestimonialsContent) => void;
}

export function TestimonialsProperties({ content, onUpdate }: Props) {
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({});
  const [showStyle, setShowStyle] = useState(false);

  const set = <K extends keyof TestimonialsContent>(key: K, value: TestimonialsContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateItem = (index: number, updates: Partial<TestimonialItem>) => {
    const items = content.items.map((item, i) => i === index ? { ...item, ...updates } : item);
    set('items', items);
  };

  const addItem = () => {
    set('items', [...content.items, { quote: 'Novo testemunho...', author: 'Nome', role: 'Cargo', avatarUrl: '' }]);
  };

  const removeItem = (index: number) => {
    set('items', content.items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Título</Label>
        <Input value={content.title} onChange={(e) => set('title', e.target.value)} />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as TestimonialsContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="cards">Cartões</SelectItem>
            <SelectItem value="carousel">Carrossel</SelectItem>
            <SelectItem value="simple">Simples</SelectItem>
            <SelectItem value="large-quote">Citação Grande</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
            <SelectItem value="grid">Grelha</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Testemunhos ({content.items.length})</Label>
          <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={addItem}>
            <Plus className="h-3 w-3 mr-1" /> Adicionar
          </Button>
        </div>

        {content.items.map((item, i) => (
          <Collapsible
            key={i}
            open={openItems[i]}
            onOpenChange={(open) => setOpenItems(prev => ({ ...prev, [i]: open }))}
          >
            <div className="border border-border rounded-lg overflow-hidden">
              <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-muted/50 transition-colors">
                <span className="flex-1 text-left truncate font-medium">{item.author}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); removeItem(i); }}
                  className="p-0.5 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="px-3 pb-3 space-y-2 border-t border-border pt-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Citação</Label>
                    <Textarea className="text-xs" value={item.quote} onChange={(e) => updateItem(i, { quote: e.target.value })} rows={3} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Autor</Label>
                    <Input className="h-8 text-xs" value={item.author} onChange={(e) => updateItem(i, { author: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Cargo</Label>
                    <Input className="h-8 text-xs" value={item.role} onChange={(e) => updateItem(i, { role: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Avatar</Label>
                    <ImageUpload
                      value={item.avatarUrl}
                      onChange={(url) => updateItem(i, { avatarUrl: url })}
                      className="w-16 h-16"
                      aspectRatio="1/1"
                      placeholder=""
                    />
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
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
          <TextStyleControls
            label="Título"
            style={content.titleStyle}
            onChange={(s) => set('titleStyle', s)}
            defaultFontSize={36}
          />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
