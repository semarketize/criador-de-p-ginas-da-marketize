import { FeaturesContent, FeatureItem, AVAILABLE_ICONS } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Paintbrush, ChevronDown } from 'lucide-react';
import { icons } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';
import { IconPicker } from '../IconPicker';
import { TextStyleControls } from './TextStyleControls';

interface Props {
  content: FeaturesContent;
  onUpdate: (content: FeaturesContent) => void;
}

export function FeaturesProperties({ content, onUpdate }: Props) {
  const [openItems, setOpenItems] = useState<Record<number, boolean>>({});
  const [showStyle, setShowStyle] = useState(false);

  const set = <K extends keyof FeaturesContent>(key: K, value: FeaturesContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateItem = (index: number, updates: Partial<FeatureItem>) => {
    const items = content.items.map((item, i) => i === index ? { ...item, ...updates } : item);
    set('items', items);
  };

  const addItem = () => {
    set('items', [...content.items, { icon: 'Star', title: 'Novo item', description: 'Descrição do item.' }]);
  };

  const removeItem = (index: number) => {
    set('items', content.items.filter((_, i) => i !== index));
  };

  const moveItem = (from: number, to: number) => {
    const items = [...content.items];
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);
    set('items', items);
  };

  const renderIconPreview = (iconName: string) => {
    const Icon = (icons as any)[iconName];
    return Icon ? <Icon className="h-4 w-4" /> : <span className="text-xs">{iconName}</span>;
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
        <Select value={content.variant} onValueChange={(v) => set('variant', v as FeaturesContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="grid">Grelha</SelectItem>
            <SelectItem value="list">Lista</SelectItem>
            <SelectItem value="cards">Cartões</SelectItem>
            <SelectItem value="icon-left">Ícone à Esquerda</SelectItem>
            <SelectItem value="bordered">Com Bordas</SelectItem>
            <SelectItem value="alternating">Alternado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Colunas</Label>
        <Select value={String(content.columns || 3)} onValueChange={(v) => set('columns', Number(v))}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2 Colunas</SelectItem>
            <SelectItem value="3">3 Colunas</SelectItem>
            <SelectItem value="4">4 Colunas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Typography Controls */}
      <Collapsible open={showStyle} onOpenChange={setShowStyle}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Paintbrush className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Personalizar Tipografia</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${showStyle ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3">
          <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
          <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
        </CollapsibleContent>
      </Collapsible>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Itens ({content.items.length})</Label>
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
                <div className="flex items-center gap-1">
                  {i > 0 && (
                    <button onClick={(e) => { e.stopPropagation(); moveItem(i, i - 1); }} className="p-0.5 text-muted-foreground hover:text-foreground">▲</button>
                  )}
                  {i < content.items.length - 1 && (
                    <button onClick={(e) => { e.stopPropagation(); moveItem(i, i + 1); }} className="p-0.5 text-muted-foreground hover:text-foreground">▼</button>
                  )}
                </div>
                {renderIconPreview(item.icon)}
                <span className="flex-1 text-left truncate font-medium">{item.title}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); removeItem(i); }}
                  className="p-0.5 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
                <ChevronDown className="h-3 w-3 text-muted-foreground transition-transform duration-200" />
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="px-3 pb-3 space-y-2 border-t border-border pt-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Ícone</Label>
                    <IconPicker value={item.icon} onChange={(v) => updateItem(i, { icon: v })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Título</Label>
                    <Input className="h-8 text-xs" value={item.title} onChange={(e) => updateItem(i, { title: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Descrição</Label>
                    <Textarea className="text-xs" value={item.description} onChange={(e) => updateItem(i, { description: e.target.value })} rows={2} />
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}
