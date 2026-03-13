import { PricingContent, PricingPlan } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, ChevronDown, Paintbrush } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { TextStyleControls } from './TextStyleControls';
import { useState } from 'react';

interface Props {
  content: PricingContent;
  onUpdate: (content: PricingContent) => void;
}

export function PricingProperties({ content, onUpdate }: Props) {
  const [showStyle, setShowStyle] = useState(false);

  const set = <K extends keyof PricingContent>(key: K, value: PricingContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updatePlan = (index: number, updates: Partial<PricingPlan>) => {
    const plans = content.plans.map((p, i) => i === index ? { ...p, ...updates } : p);
    set('plans', plans);
  };

  const addPlan = () => {
    set('plans', [...content.plans, {
      name: 'Novo Plano',
      price: '0',
      period: '/mês',
      description: 'Descrição do plano.',
      features: ['Funcionalidade 1'],
      ctaText: 'Escolher',
      ctaLink: '#',
      highlighted: false,
    }]);
  };

  const removePlan = (index: number) => {
    set('plans', content.plans.filter((_, i) => i !== index));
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
        <Select value={content.variant} onValueChange={(v) => set('variant', v as PricingContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="cards">Cards</SelectItem>
            <SelectItem value="comparison">Comparação</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
            <SelectItem value="gradient">Gradiente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">Planos ({content.plans.length})</Label>
          <Button variant="ghost" size="sm" onClick={addPlan} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" />Adicionar</Button>
        </div>
        {content.plans.map((plan, i) => (
          <div key={i} className="border border-border rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <Input value={plan.name} onChange={(e) => updatePlan(i, { name: e.target.value })} className="h-7 text-xs font-semibold" />
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => removePlan(i)}>
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input value={plan.price} onChange={(e) => updatePlan(i, { price: e.target.value })} placeholder="Preço" className="h-7 text-xs" />
              <Input value={plan.period} onChange={(e) => updatePlan(i, { period: e.target.value })} placeholder="/mês" className="h-7 text-xs" />
            </div>
            <Input value={plan.description} onChange={(e) => updatePlan(i, { description: e.target.value })} placeholder="Descrição" className="h-7 text-xs" />
            <Textarea
              value={plan.features.join('\n')}
              onChange={(e) => updatePlan(i, { features: e.target.value.split('\n').filter(Boolean) })}
              placeholder="Uma funcionalidade por linha"
              rows={3}
              className="text-xs"
            />
            <div className="flex items-center gap-2">
              <Switch checked={plan.highlighted} onCheckedChange={(v) => updatePlan(i, { highlighted: v })} />
              <span className="text-xs text-muted-foreground">Destacar</span>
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
          <TextStyleControls label="Título" style={content.titleStyle} onChange={(s) => set('titleStyle', s)} defaultFontSize={36} />
          <TextStyleControls label="Subtítulo" style={content.subtitleStyle} onChange={(s) => set('subtitleStyle', s)} defaultFontSize={18} />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
