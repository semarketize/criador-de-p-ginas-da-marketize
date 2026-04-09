import { PageElement, ElementStyle, TextElementProps, HeadingElementProps, ImageElementProps, ButtonElementProps, DividerElementProps, SpacerElementProps, IconElementProps, VideoElementProps, WhatsAppElementProps, CountdownElementProps, ListElementProps, BadgeElementProps, SocialIconsElementProps, MapElementProps, HtmlEmbedElementProps } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { IconPicker } from '../IconPicker';
import { ImageUpload } from '../ImageUpload';
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline, Strikethrough, Trash2, ChevronDown, Ruler, Smartphone } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { ElementStylePanel } from './ElementStylePanel';

interface Props {
  element: PageElement;
  onUpdate: (props: Record<string, any>) => void;
  onUpdateStyle?: (style: ElementStyle) => void;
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

export function ElementProperties({ element, onUpdate, onUpdateStyle, onDelete }: Props) {
  const [showSpacing, setShowSpacing] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const p = element.props;
  const set = (key: string, value: any) => onUpdate({ ...p, [key]: value });
  const elStyle = element.elementStyle || {};
  const setStyle = (key: keyof ElementStyle, value: any) => {
    onUpdateStyle?.({ ...elStyle, [key]: value });
  };

  const ELEMENT_LABELS: Record<string, string> = {
    heading: 'Título', text: 'Texto', image: 'Imagem', button: 'Botão',
    divider: 'Separador', spacer: 'Espaçador', icon: 'Ícone', video: 'Vídeo', columns: 'Colunas', whatsapp: 'WhatsApp', countdown: 'Countdown',
    list: 'Lista', badge: 'Badge', 'social-icons': 'Social Icons', map: 'Mapa', 'html-embed': 'HTML',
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
              <Label className="text-xs">Tamanho: {hp.fontSize || 'Auto'}px</Label>
              <Slider value={[hp.fontSize || 32]} onValueChange={([v]) => set('fontSize', v)} min={14} max={72} step={1} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Alinhamento</Label>
              <AlignPicker value={hp.align} onChange={(v) => set('align', v)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor</Label>
              <div className="flex gap-1">
                <Input type="color" value={hp.color || '#000000'} onChange={(e) => set('color', e.target.value)} className="h-8 w-12 p-0.5 cursor-pointer" />
                <button onClick={() => set('color', undefined)} className="h-8 px-2 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Auto</button>
              </div>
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
              <div className="flex gap-1">
                <Input type="color" value={tp.color || '#000000'} onChange={(e) => set('color', e.target.value)} className="h-8 w-12 p-0.5 cursor-pointer" />
                <button onClick={() => set('color', undefined)} className="h-8 px-2 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Auto</button>
              </div>
            </div>
          </>
        );
      })()}

      {element.type === 'image' && (() => {
        const ip = p as ImageElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Imagem</Label>
              <ImageUpload
                value={ip.src}
                onChange={(url) => set('src', url)}
                placeholder="Carregar imagem"
                aspectRatio="16/9"
              />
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
                <Input type="color" value={bp.bgColor || '#3b82f6'} onChange={(e) => set('bgColor', e.target.value)} className="h-8 p-0.5 cursor-pointer" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Cor texto</Label>
                <Input type="color" value={bp.textColor || '#ffffff'} onChange={(e) => set('textColor', e.target.value)} className="h-8 p-0.5 cursor-pointer" />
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
              <Input type="color" value={dp.color || '#e5e7eb'} onChange={(e) => set('color', e.target.value)} className="h-8 p-0.5 cursor-pointer" />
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
              <Input type="color" value={ip.color || '#3b82f6'} onChange={(e) => set('color', e.target.value)} className="h-8 p-0.5 cursor-pointer" />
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

      {element.type === 'whatsapp' && (() => {
        const wp = p as WhatsAppElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Número de telefone</Label>
              <Input value={wp.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+351912345678" className="h-8 text-xs" />
              <p className="text-[10px] text-muted-foreground">Com código do país (ex: +55, +351)</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Mensagem padrão</Label>
              <textarea value={wp.message || ''} onChange={(e) => set('message', e.target.value)} className="w-full h-16 text-xs rounded-md border border-input bg-background px-3 py-2 resize-none" placeholder="Olá! Gostaria de saber mais..." />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto do botão</Label>
              <Input value={wp.label || ''} onChange={(e) => set('label', e.target.value)} placeholder="Fale connosco" className="h-8 text-xs" />
              <p className="text-[10px] text-muted-foreground">Deixe vazio para mostrar só o ícone</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Posição</Label>
              <Select value={wp.position || 'floating-right'} onValueChange={(v) => set('position', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="inline">Inline (dentro da secção)</SelectItem>
                  <SelectItem value="floating-right">Flutuante — Canto inferior direito</SelectItem>
                  <SelectItem value="floating-left">Flutuante — Canto inferior esquerdo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho: {wp.size || 56}px</Label>
              <Slider value={[wp.size || 56]} onValueChange={([v]) => set('size', v)} min={40} max={80} step={4} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor de fundo</Label>
              <div className="flex gap-1">
                <Input type="color" value={wp.bgColor || '#25D366'} onChange={(e) => set('bgColor', e.target.value)} className="h-8 w-12 p-0.5 cursor-pointer" />
                <button onClick={() => set('bgColor', '#25D366')} className="h-8 px-2 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">WhatsApp</button>
              </div>
            </div>
          </>
        );
      })()}

      {/* Element Spacing Controls */}
      {element.type === 'countdown' && (() => {
        const cd = p as CountdownElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Data e hora alvo</Label>
              <Input type="datetime-local" value={cd.targetDate ? cd.targetDate.slice(0, 16) : ''} onChange={(e) => set('targetDate', new Date(e.target.value).toISOString())} className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto acima do timer</Label>
              <Input value={cd.label || ''} onChange={(e) => set('label', e.target.value)} placeholder="Oferta termina em:" className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Mensagem ao expirar</Label>
              <Input value={cd.expiredMessage || ''} onChange={(e) => set('expiredMessage', e.target.value)} placeholder="Oferta expirada!" className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Estilo</Label>
              <Select value={cd.variant || 'boxes'} onValueChange={(v) => set('variant', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="boxes">Caixas (padrão)</SelectItem>
                  <SelectItem value="inline">Inline</SelectItem>
                  <SelectItem value="minimal">Minimalista</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho</Label>
              <Select value={cd.size || 'md'} onValueChange={(v) => set('size', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sm">Pequeno</SelectItem>
                  <SelectItem value="md">Médio</SelectItem>
                  <SelectItem value="lg">Grande</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cores</Label>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Fundo</span>
                  <Input type="color" value={cd.bgColor || '#1e293b'} onChange={(e) => set('bgColor', e.target.value)} className="h-8 w-full p-0.5 cursor-pointer" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Números</span>
                  <Input type="color" value={cd.textColor || '#ffffff'} onChange={(e) => set('textColor', e.target.value)} className="h-8 w-full p-0.5 cursor-pointer" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground">Texto</span>
                  <Input type="color" value={cd.labelColor || '#94a3b8'} onChange={(e) => set('labelColor', e.target.value)} className="h-8 w-full p-0.5 cursor-pointer" />
                </div>
              </div>
            </div>
          </>
        );
      })()}

      {/* New element types */}
      {element.type === 'list' && (() => {
        const lp = p as ListElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Itens (um por linha)</Label>
              <textarea value={(lp.items || []).join('\n')} onChange={(e) => set('items', e.target.value.split('\n'))} className="w-full h-24 text-xs rounded-md border border-input bg-background px-3 py-2 resize-none" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Estilo</Label>
              <Select value={lp.style || 'bullet'} onValueChange={(v) => set('style', v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bullet">Bullets</SelectItem>
                  <SelectItem value="numbered">Numerada</SelectItem>
                  <SelectItem value="icon">Com ícone</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho: {lp.fontSize || 16}px</Label>
              <Slider value={[lp.fontSize || 16]} onValueChange={([v]) => set('fontSize', v)} min={12} max={24} step={1} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Cor texto</Label>
                <Input type="color" value={lp.textColor || '#000000'} onChange={(e) => set('textColor', e.target.value)} className="h-8 w-full p-0.5 cursor-pointer" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Cor ícone</Label>
                <Input type="color" value={lp.iconColor || '#3b82f6'} onChange={(e) => set('iconColor', e.target.value)} className="h-8 w-full p-0.5 cursor-pointer" />
              </div>
            </div>
          </>
        );
      })()}

      {element.type === 'badge' && (() => {
        const bp = p as BadgeElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Texto</Label>
              <Input value={bp.text} onChange={(e) => set('text', e.target.value)} className="h-8 text-xs" />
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
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Cor fundo</Label>
                <Input type="color" value={bp.bgColor || '#3b82f6'} onChange={(e) => set('bgColor', e.target.value)} className="h-8 p-0.5 cursor-pointer" />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">Cor texto</Label>
                <Input type="color" value={bp.textColor || '#ffffff'} onChange={(e) => set('textColor', e.target.value)} className="h-8 p-0.5 cursor-pointer" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Raio: {bp.borderRadius ?? 999}px</Label>
              <Slider value={[bp.borderRadius ?? 999]} onValueChange={([v]) => set('borderRadius', v)} min={0} max={999} step={1} />
            </div>
          </>
        );
      })()}

      {element.type === 'social-icons' && (() => {
        const sp = p as SocialIconsElementProps;
        const platforms = ['facebook', 'instagram', 'twitter', 'linkedin', 'youtube', 'github', 'mail', 'globe'];
        return (
          <>
            <div className="space-y-2">
              <Label className="text-xs">Redes sociais</Label>
              {(sp.links || []).map((link, i) => (
                <div key={i} className="flex gap-1">
                  <Select value={link.platform} onValueChange={(v) => {
                    const links = [...(sp.links || [])];
                    links[i] = { ...links[i], platform: v };
                    set('links', links);
                  }}>
                    <SelectTrigger className="h-8 text-xs w-28"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {platforms.map(pl => <SelectItem key={pl} value={pl}>{pl}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input value={link.url} onChange={(e) => {
                    const links = [...(sp.links || [])];
                    links[i] = { ...links[i], url: e.target.value };
                    set('links', links);
                  }} placeholder="URL" className="h-8 text-xs flex-1" />
                  <button onClick={() => set('links', (sp.links || []).filter((_, j) => j !== i))} className="h-8 px-2 text-xs text-destructive hover:bg-muted rounded">✕</button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => set('links', [...(sp.links || []), { platform: 'facebook', url: '#' }])} className="w-full text-xs h-8">+ Adicionar rede</Button>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tamanho: {sp.size || 24}px</Label>
              <Slider value={[sp.size || 24]} onValueChange={([v]) => set('size', v)} min={16} max={48} step={2} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Alinhamento</Label>
              <AlignPicker value={sp.align} onChange={(v) => set('align', v)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cor</Label>
              <div className="flex gap-1">
                <Input type="color" value={sp.color || '#000000'} onChange={(e) => set('color', e.target.value)} className="h-8 w-12 p-0.5 cursor-pointer" />
                <button onClick={() => set('color', undefined)} className="h-8 px-2 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Auto</button>
              </div>
            </div>
          </>
        );
      })()}

      {element.type === 'map' && (() => {
        const mp = p as MapElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Endereço</Label>
              <Input value={mp.address || ''} onChange={(e) => set('address', e.target.value)} placeholder="Rua, Cidade, País" className="h-8 text-xs" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Altura: {mp.height || 300}px</Label>
              <Slider value={[mp.height || 300]} onValueChange={([v]) => set('height', v)} min={150} max={600} step={25} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Zoom: {mp.zoom || 14}</Label>
              <Slider value={[mp.zoom || 14]} onValueChange={([v]) => set('zoom', v)} min={1} max={20} step={1} />
            </div>
          </>
        );
      })()}

      {element.type === 'html-embed' && (() => {
        const hp = p as HtmlEmbedElementProps;
        return (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Código HTML</Label>
              <textarea value={hp.code || ''} onChange={(e) => set('code', e.target.value)} className="w-full h-32 text-xs rounded-md border border-input bg-background px-3 py-2 resize-none font-mono" placeholder="<div>...</div>" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Altura mínima: {hp.height || 200}px</Label>
              <Slider value={[hp.height || 200]} onValueChange={([v]) => set('height', v)} min={50} max={600} step={25} />
            </div>
          </>
        );
      })()}

      {/* Advanced Style Panel */}
      {onUpdateStyle && (
        <div className="pt-2 border-t border-border/50">
          <Label className="text-xs font-semibold text-muted-foreground mb-2 block">Estilos Avançados</Label>
          <ElementStylePanel style={elStyle} onChange={(newStyle) => onUpdateStyle?.(newStyle)} />
        </div>
      )}
      {onUpdateStyle && (
        <Collapsible open={showSpacing} onOpenChange={setShowSpacing}>
          <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
            <Ruler className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1 text-left">Espaçamento</span>
            <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${showSpacing ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Margem superior: {elStyle.marginTop ?? 0}px</Label>
              <Slider value={[elStyle.marginTop ?? 0]} onValueChange={([v]) => setStyle('marginTop', v)} min={0} max={80} step={4} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Margem inferior: {elStyle.marginBottom ?? 0}px</Label>
              <Slider value={[elStyle.marginBottom ?? 0]} onValueChange={([v]) => setStyle('marginBottom', v)} min={0} max={80} step={4} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Padding: {elStyle.padding ?? 0}px</Label>
              <Slider value={[elStyle.padding ?? 0]} onValueChange={([v]) => setStyle('padding', v)} min={0} max={40} step={4} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Largura</Label>
              <Select value={elStyle.width || '100%'} onValueChange={(v) => setStyle('width', v)}>
                <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto</SelectItem>
                  <SelectItem value="50%">50%</SelectItem>
                  <SelectItem value="75%">75%</SelectItem>
                  <SelectItem value="100%">100%</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Cor de fundo</Label>
              <div className="flex gap-1">
                <Input type="color" value={elStyle.backgroundColor || '#ffffff'} onChange={(e) => setStyle('backgroundColor', e.target.value)} className="h-7 w-10 p-0.5 cursor-pointer" />
                <button onClick={() => setStyle('backgroundColor', undefined)} className="h-7 px-1.5 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Auto</button>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Z-Index Control */}
      {onUpdateStyle && (
        <div className="space-y-1.5">
          <Label className="text-[10px] text-muted-foreground">Camada (z-index): {elStyle.zIndex ?? 'auto'}</Label>
          <div className="flex gap-1">
            <Slider value={[elStyle.zIndex ?? 0]} onValueChange={([v]) => setStyle('zIndex', v)} min={0} max={50} step={1} />
            <button onClick={() => setStyle('zIndex', undefined)} className="h-7 px-1.5 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted shrink-0">Auto</button>
          </div>
        </div>
      )}

      {/* Mobile Responsive Controls */}
      {onUpdateStyle && (
        <Collapsible open={showMobile} onOpenChange={setShowMobile}>
          <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
            <Smartphone className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1 text-left">Responsivo (Mobile)</span>
            <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${showMobile ? 'rotate-180' : ''}`} />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] text-muted-foreground">Esconder no mobile</Label>
              <Switch
                checked={elStyle.mobileHidden || false}
                onCheckedChange={(v) => setStyle('mobileHidden', v)}
              />
            </div>
            {['heading', 'text', 'button'].includes(element.type) && (
              <div className="space-y-1.5">
                <Label className="text-[10px] text-muted-foreground">
                  Tamanho de fonte mobile: {elStyle.mobileFontSize || 'Auto'}px
                </Label>
                <Slider
                  value={[elStyle.mobileFontSize || (p.fontSize || 16)]}
                  onValueChange={([v]) => setStyle('mobileFontSize', v)}
                  min={10}
                  max={48}
                  step={1}
                />
                <button
                  onClick={() => setStyle('mobileFontSize', undefined)}
                  className="h-6 px-2 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted"
                >
                  Auto
                </button>
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Largura no mobile</Label>
              <Select value={elStyle.mobileWidth || '100%'} onValueChange={(v) => setStyle('mobileWidth', v)}>
                <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto</SelectItem>
                  <SelectItem value="50%">50%</SelectItem>
                  <SelectItem value="75%">75%</SelectItem>
                  <SelectItem value="100%">100%</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
