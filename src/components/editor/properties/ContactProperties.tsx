import { ContactContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  content: ContactContent;
  onUpdate: (content: ContactContent) => void;
}

export function ContactProperties({ content, onUpdate }: Props) {
  const set = <K extends keyof ContactContent>(key: K, value: ContactContent[K]) =>
    onUpdate({ ...content, [key]: value });

  const updateField = (index: number, updates: Partial<ContactContent['fields'][0]>) => {
    const fields = content.fields.map((f, i) => i === index ? { ...f, ...updates } : f);
    set('fields', fields);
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
        <Label className="text-xs">Texto do Botão</Label>
        <Input value={content.buttonText} onChange={(e) => set('buttonText', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as ContactContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="simple">Simples</SelectItem>
            <SelectItem value="split">Dividido</SelectItem>
            <SelectItem value="card">Card</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold">Campos ({content.fields.length})</Label>
          <Button variant="ghost" size="sm" onClick={() => set('fields', [...content.fields, { label: 'Novo Campo', type: 'text', required: false }])} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" />Adicionar</Button>
        </div>
        {content.fields.map((field, i) => (
          <div key={i} className="border border-border rounded-lg p-3 space-y-2">
            <div className="flex items-center gap-2">
              <Input value={field.label} onChange={(e) => updateField(i, { label: e.target.value })} className="h-7 text-xs flex-1" />
              <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => set('fields', content.fields.filter((_, fi) => fi !== i))}>
                <Trash2 className="h-3 w-3 text-destructive" />
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <Select value={field.type} onValueChange={(v) => updateField(i, { type: v as 'text' | 'email' | 'textarea' })}>
                <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Texto</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="textarea">Texto Longo</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1.5">
                <Switch checked={field.required} onCheckedChange={(v) => updateField(i, { required: v })} />
                <span className="text-xs text-muted-foreground">Obrigatório</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
