import { ElementStyle } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Square, Droplets, Palette, RotateCw, Zap, MousePointer } from 'lucide-react';
import { useState } from 'react';

interface Props {
  style: ElementStyle;
  onChange: (style: ElementStyle) => void;
}

export function ElementStylePanel({ style, onChange }: Props) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  const set = <K extends keyof ElementStyle>(key: K, value: ElementStyle[K]) =>
    onChange({ ...style, [key]: value });

  return (
    <div className="space-y-2">
      {/* Borders */}
      <Collapsible open={openSections.border} onOpenChange={() => toggle('border')}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Square className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Bordas</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${openSections.border ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
          <div className="space-y-1.5">
            <Label className="text-[10px] text-muted-foreground">Estilo</Label>
            <Select value={style.borderStyle || 'none'} onValueChange={(v) => set('borderStyle', v as any)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma</SelectItem>
                <SelectItem value="solid">Sólida</SelectItem>
                <SelectItem value="dashed">Tracejada</SelectItem>
                <SelectItem value="dotted">Pontilhada</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {style.borderStyle && style.borderStyle !== 'none' && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[10px] text-muted-foreground">Espessura: {style.borderWidth ?? 1}px</Label>
                <Slider value={[style.borderWidth ?? 1]} onValueChange={([v]) => set('borderWidth', v)} min={1} max={8} step={1} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] text-muted-foreground">Cor</Label>
                <Input type="color" value={style.borderColor || '#e5e7eb'} onChange={(e) => set('borderColor', e.target.value)} className="h-7 w-10 p-0.5 cursor-pointer" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: 'borderRadiusTL' as const, label: '↖' },
                  { key: 'borderRadiusTR' as const, label: '↗' },
                  { key: 'borderRadiusBL' as const, label: '↙' },
                  { key: 'borderRadiusBR' as const, label: '↘' },
                ].map(({ key, label }) => (
                  <div key={key} className="space-y-1">
                    <Label className="text-[10px] text-muted-foreground">{label} {style[key] ?? 0}px</Label>
                    <Slider value={[style[key] ?? 0]} onValueChange={([v]) => set(key, v)} min={0} max={40} step={2} />
                  </div>
                ))}
              </div>
            </>
          )}
        </CollapsibleContent>
      </Collapsible>

      {/* Shadow */}
      <Collapsible open={openSections.shadow} onOpenChange={() => toggle('shadow')}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Droplets className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Sombra</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${openSections.shadow ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
          <div className="space-y-1.5">
            <Label className="text-[10px] text-muted-foreground">Intensidade</Label>
            <Select value={style.shadow || 'none'} onValueChange={(v) => set('shadow', v as any)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma</SelectItem>
                <SelectItem value="sm">Leve</SelectItem>
                <SelectItem value="md">Média</SelectItem>
                <SelectItem value="lg">Grande</SelectItem>
                <SelectItem value="xl">Extra grande</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {style.shadow && style.shadow !== 'none' && (
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Cor da sombra</Label>
              <div className="flex gap-1">
                <Input type="color" value={style.shadowColor || '#000000'} onChange={(e) => set('shadowColor', e.target.value)} className="h-7 w-10 p-0.5 cursor-pointer" />
                <button onClick={() => set('shadowColor', undefined)} className="h-7 px-1.5 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Auto</button>
              </div>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>

      {/* Gradient Background */}
      <Collapsible open={openSections.gradient} onOpenChange={() => toggle('gradient')}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Palette className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Gradiente</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${openSections.gradient ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">De</Label>
              <div className="flex gap-1">
                <Input type="color" value={style.gradientFrom || '#3b82f6'} onChange={(e) => set('gradientFrom', e.target.value)} className="h-7 w-10 p-0.5 cursor-pointer" />
                {style.gradientFrom && <button onClick={() => set('gradientFrom', undefined)} className="h-7 px-1 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">✕</button>}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] text-muted-foreground">Para</Label>
              <div className="flex gap-1">
                <Input type="color" value={style.gradientTo || '#8b5cf6'} onChange={(e) => set('gradientTo', e.target.value)} className="h-7 w-10 p-0.5 cursor-pointer" />
                {style.gradientTo && <button onClick={() => set('gradientTo', undefined)} className="h-7 px-1 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">✕</button>}
              </div>
            </div>
          </div>
          {(style.gradientFrom || style.gradientTo) && (
            <div className="space-y-1.5">
              <Label className="text-[10px] text-muted-foreground">Direção: {style.gradientDirection ?? 135}°</Label>
              <Slider value={[style.gradientDirection ?? 135]} onValueChange={([v]) => set('gradientDirection', v)} min={0} max={360} step={15} />
            </div>
          )}
          {(style.gradientFrom || style.gradientTo) && (
            <div className="h-6 rounded" style={{ background: `linear-gradient(${style.gradientDirection ?? 135}deg, ${style.gradientFrom || '#3b82f6'}, ${style.gradientTo || '#8b5cf6'})` }} />
          )}
        </CollapsibleContent>
      </Collapsible>

      {/* Transform */}
      <Collapsible open={openSections.transform} onOpenChange={() => toggle('transform')}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <RotateCw className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Transformações</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${openSections.transform ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
          <div className="space-y-1.5">
            <Label className="text-[10px] text-muted-foreground">Rotação: {style.rotation ?? 0}°</Label>
            <Slider value={[style.rotation ?? 0]} onValueChange={([v]) => set('rotation', v)} min={-180} max={180} step={5} />
            {style.rotation !== undefined && style.rotation !== 0 && (
              <button onClick={() => set('rotation', 0)} className="h-6 px-2 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Reset</button>
            )}
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] text-muted-foreground">Escala: {((style.scale ?? 1) * 100).toFixed(0)}%</Label>
            <Slider value={[(style.scale ?? 1) * 100]} onValueChange={([v]) => set('scale', v / 100)} min={50} max={200} step={5} />
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Animation */}
      <Collapsible open={openSections.anim} onOpenChange={() => toggle('anim')}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <Zap className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Animação</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${openSections.anim ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
          <Select value={style.animation || 'none'} onValueChange={(v) => set('animation', v as any)}>
            <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Nenhuma</SelectItem>
              <SelectItem value="fade">Fade</SelectItem>
              <SelectItem value="slide-up">Slide Up</SelectItem>
              <SelectItem value="zoom">Zoom</SelectItem>
              <SelectItem value="bounce">Bounce</SelectItem>
            </SelectContent>
          </Select>
        </CollapsibleContent>
      </Collapsible>

      {/* Hover */}
      <Collapsible open={openSections.hover} onOpenChange={() => toggle('hover')}>
        <CollapsibleTrigger className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors">
          <MousePointer className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="flex-1 text-left">Hover</span>
          <ChevronDown className={`h-3 w-3 text-muted-foreground transition-transform ${openSections.hover ? 'rotate-180' : ''}`} />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-3 space-y-3 border border-border/50 rounded-lg p-3 mt-2">
          <div className="space-y-1.5">
            <Label className="text-[10px] text-muted-foreground">Cor de fundo hover</Label>
            <div className="flex gap-1">
              <Input type="color" value={style.hoverBgColor || '#f3f4f6'} onChange={(e) => set('hoverBgColor', e.target.value)} className="h-7 w-10 p-0.5 cursor-pointer" />
              {style.hoverBgColor && <button onClick={() => set('hoverBgColor', undefined)} className="h-7 px-1.5 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted">Auto</button>}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-[10px] text-muted-foreground">Escala hover: {((style.hoverScale ?? 1) * 100).toFixed(0)}%</Label>
            <Slider value={[(style.hoverScale ?? 1) * 100]} onValueChange={([v]) => set('hoverScale', v / 100)} min={100} max={120} step={1} />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
