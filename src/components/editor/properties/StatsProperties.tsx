import { StatsContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  content: StatsContent;
  onUpdate: (content: StatsContent) => void;
}

export function StatsProperties({ content, onUpdate }: Props) {
  const set = <K extends keyof StatsContent>(key: K, value: StatsContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateItem = (index: number, updates: Partial<StatsContent['items'][0]>) => {
    const items = content.items.map((item, i) => i === index ? { ...item, ...updates } : item);
    set('items', items);
  };

  const moveItem = (from: number, to: number) => {
    const items = [...content.items];
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);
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
              <div className="flex items-center gap-1">
                {i > 0 && <button onClick={() => moveItem(i, i - 1)} className="p-0.5 text-muted-foreground hover:text-foreground text-xs">▲</button>}
                {i < content.items.length - 1 && <button onClick={() => moveItem(i, i + 1)} className="p-0.5 text-muted-foreground hover:text-foreground text-xs">▼</button>}
              </div>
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
    </div>
  );
}
