import { StatsContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ChevronDown, Paintbrush } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { TextStyleControls } from './TextStyleControls';
import { useState } from 'react';

interface Props {
  content: StatsContent;
  onUpdate: (content: StatsContent) => void;
}

export function StatsProperties({ content, onUpdate }: Props) {
  const [showStyle, setShowStyle] = useState(false);

  const set = <K extends keyof StatsContent>(key: K, value: StatsContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateItem = (index: number, updates: Partial<StatsContent['items'][0]>) => {
    const items = content.items.map((item, i) => i === index ? { ...item, ...updates } : item);
    set('items', items);
  };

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
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as StatsContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="inline">Em Linha</SelectItem>
            <SelectItem value="cards">Cards</SelectItem>
            <SelectItem value="centered">Centrado</SelectItem>
            <SelectItem value="gradient">Gradiente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">Estatísticas ({content.items.length})</Label>
          <Button variant="ghost" size="sm" onClick={() => set('items', [...content.items, { value: '0', label: 'Nova Estatística', suffix: '' }])} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" />Adicionar</Button>
        </div>
        {content.items.map((item, i) => (
          <div key={i} className="border border-border rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Input value={item.label} onChange={(e) => updateItem(i, { label: e.target.value })} placeholder="Label" className="h-7 text-xs flex-1" />
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => set('items', content.items.filter((_, fi) => fi !== i))}>
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Input value={item.prefix || ''} onChange={(e) => updateItem(i, { prefix: e.target.value })} placeholder="Prefixo" className="h-7 text-xs" />
              <Input value={item.value} onChange={(e) => updateItem(i, { value: e.target.value })} placeholder="Valor" className="h-7 text-xs" />
              <Input value={item.suffix || ''} onChange={(e) => updateItem(i, { suffix: e.target.value })} placeholder="Sufixo" className="h-7 text-xs" />
            </div>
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
          <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={30} />
          <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={16} />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
