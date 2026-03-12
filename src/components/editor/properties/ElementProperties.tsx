import { PageElement, TextElementProps, HeadingElementProps, ImageElementProps, ButtonElementProps, DividerElementProps, SpacerElementProps, IconElementProps, VideoElementProps } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { IconPicker } from '../IconPicker';
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, Strikethrough, Trash2 } from 'lucide-react';

interface Props {
  element: PageElement;
  onUpdate: (props: Record<string, any>) => void;
  onDelete: () => void;
}

function AlignPicker({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center bg-muted rounded-md p-0.5">
      {[
        { v: 'left', icon: AlignLeft },
        { v: 'center', icon: AlignCenter },
        { v: 'right', icon: AlignRight },
      ].map(({ v, icon: Icon }) => (
        <button key={v} onClick={() => onChange(v)} className={`p-1.5 rounded transition-colors ${value === v ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}>
          <Icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  );
}

export function ElementProperties({ element, onUpdate, onDelete }: Props) {
  const p = element.props;
  const set = (key: string, value: any) => onUpdate({ ...p, [key]: value });

  const ELEMENT_LABELS: Record<string, string> = {
    heading: 'Título', text: 'Texto', image: 'Imagem', button: 'Botão',
    divider: 'Separador', spacer: 'Espaçador', icon: 'Ícone', video: 'Vídeo',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase">{ELEMENT_LABELS[element.type] || element.type}</span>
        <Button variant="ghost" size="sm" onClick={onDelete} className="h-7 text-xs text-destructive hover:text-destructive">
          <Trash2 className="h-3 w-3 mr-1" />Eliminar
        </Button>
      </div>

      {element.type === 'heading' && (() => {
        const hp = p as HeadingElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto</Label>
              <Input value={hp.text} onChange={(e) => set('text', e.target.value)} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Nível</Label>
              <Select value={hp.level || 'h2'} onValueChange={(v) => set('level', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="h1">H1 - Muito grande</SelectItem>
                  <SelectItem value="h2">H2 - Grande</SelectItem>
                  <SelectItem value="h3">H3 - Médio</SelectItem>
                  <SelectItem value="h4">H4 - Pequeno</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Alinhamento</Label>
              <AlignPicker value={hp.align} onChange={(v) => set('align', v)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor</Label>
              <Input type="color" value={hp.color || '#000000'} onChange={(e) => set('color', e.target.value)} className="h-8 w-full" />
            </div>
          </>
        );
      })()}

      {element.type === 'text' && (() => {
        const tp = p as TextElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto</Label>
              <textarea value={tp.text} onChange={(e) => set('text', e.target.value)} className="w-full h-20 text-xs rounded-md border border-input bg-background px-3 py-2 resize-none" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho: {tp.fontSize || 16}px</Label>
              <Slider value={[tp.fontSize || 16]} onValueChange={([v]) => set('fontSize', v)} min={12} max={32} step={1} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Formatação</Label>
              <div className="flex items-center gap-1">
                {[
                  { key: 'fontWeight', active: tp.fontWeight === '700', icon: Bold, on: '700', off: '400' },
                  { key: 'italic', active: !!tp.italic, icon: Italic },
                  { key: 'underline', active: !!tp.underline, icon: Underline },
                  { key: 'lineThrough', active: !!tp.lineThrough, icon: Strikethrough },
                ].map(({ key, active, icon: Icon, on, off }) => (
                  <button key={key} onClick={() => set(key, on ? (active ? off : on) : !active)} className={`p-1.5 rounded transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Alinhamento</Label>
              <AlignPicker value={tp.align} onChange={(v) => set('align', v)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor</Label>
              <Input type="color" value={tp.color || '#000000'} onChange={(e) => set('color', e.target.value)} className="h-8 w-full" />
            </div>
          </>
        );
      })()}

      {element.type === 'image' && (() => {
        const ip = p as ImageElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">URL da imagem</Label>
              <Input value={ip.src} onChange={(e) => set('src', e.target.value)} placeholder="https://..." className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto alternativo</Label>
              <Input value={ip.alt || ''} onChange={(e) => set('alt', e.target.value)} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Largura máxima: {ip.maxWidth || 100}%</Label>
              <Slider value={[ip.maxWidth || 100]} onValueChange={([v]) => set('maxWidth', v)} min={20} max={100} step={5} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Raio de borda: {ip.borderRadius || 0}px</Label>
              <Slider value={[ip.borderRadius || 0]} onValueChange={([v]) => set('borderRadius', v)} min={0} max={40} step={2} />
            </div>
          </>
        );
      })()}

      {element.type === 'button' && (() => {
        const bp = p as ButtonElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto</Label>
              <Input value={bp.text} onChange={(e) => set('text', e.target.value)} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Link</Label>
              <Input value={bp.link} onChange={(e) => set('link', e.target.value)} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho</Label>
              <Select value={bp.size || 'md'} onValueChange={(v) => set('size', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sm">Pequeno</SelectItem>
                  <SelectItem value="md">Médio</SelectItem>
                  <SelectItem value="lg">Grande</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Alinhamento</Label>
              <AlignPicker value={bp.align} onChange={(v) => set('align', v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Cor fundo</Label>
                <Input type="color" value={bp.bgColor || '#3b82f6'} onChange={(e) => set('bgColor', e.target.value)} className="h-8" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Cor texto</Label>
                <Input type="color" value={bp.textColor || '#ffffff'} onChange={(e) => set('textColor', e.target.value)} className="h-8" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Raio de borda: {bp.borderRadius || 8}px</Label>
              <Slider value={[bp.borderRadius || 8]} onValueChange={([v]) => set('borderRadius', v)} min={0} max={40} step={2} />
            </div>
          </>
        );
      })()}

      {element.type === 'divider' && (() => {
        const dp = p as DividerElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Estilo</Label>
              <Select value={dp.style || 'solid'} onValueChange={(v) => set('style', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="solid">Sólido</SelectItem>
                  <SelectItem value="dashed">Tracejado</SelectItem>
                  <SelectItem value="dotted">Pontilhado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Espessura: {dp.thickness || 1}px</Label>
              <Slider value={[dp.thickness || 1]} onValueChange={([v]) => set('thickness', v)} min={1} max={6} step={1} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor</Label>
              <Input type="color" value={dp.color || '#e5e7eb'} onChange={(e) => set('color', e.target.value)} className="h-8" />
            </div>
          </>
        );
      })()}

      {element.type === 'spacer' && (() => {
        const sp = p as SpacerElementProps;
        return (
          <div className="space-y-1.5">
            <Label className="text-xs">Altura: {sp.height}px</Label>
            <Slider value={[sp.height]} onValueChange={([v]) => set('height', v)} min={8} max={200} step={4} />
          </div>
        );
      })()}

      {element.type === 'icon' && (() => {
        const ip = p as IconElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Ícone</Label>
              <IconPicker value={ip.icon} onChange={(v) => set('icon', v)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho: {ip.size || 48}px</Label>
              <Slider value={[ip.size || 48]} onValueChange={([v]) => set('size', v)} min={16} max={128} step={4} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Alinhamento</Label>
              <AlignPicker value={ip.align} onChange={(v) => set('align', v)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor</Label>
              <Input type="color" value={ip.color || '#3b82f6'} onChange={(e) => set('color', e.target.value)} className="h-8" />
            </div>
          </>
        );
      })()}

      {element.type === 'video' && (() => {
        const vp = p as VideoElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">URL do vídeo</Label>
              <Input value={vp.url} onChange={(e) => set('url', e.target.value)} placeholder="YouTube ou Vimeo URL" className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Proporção</Label>
              <Select value={vp.aspectRatio || '16/9'} onValueChange={(v) => set('aspectRatio', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="16/9">16:9</SelectItem>
                  <SelectItem value="4/3">4:3</SelectItem>
                  <SelectItem value="1/1">1:1</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        );
      })()}
    </div>
  );
}
