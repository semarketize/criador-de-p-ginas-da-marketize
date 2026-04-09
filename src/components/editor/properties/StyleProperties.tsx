import { SectionStyle } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Monitor, Smartphone, Sparkles, Loader2 } from 'lucide-react';
import { ImageUpload } from '@/components/editor/ImageUpload';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const BG_PRESETS = [
  { label: 'Padrão', value: '' },
  { label: 'Branco', value: '#ffffff' },
  { label: 'Cinza claro', value: '#f9fafb' },
  { label: 'Cinza', value: '#f3f4f6' },
  { label: 'Escuro', value: '#111827' },
  { label: 'Azul claro', value: '#eff6ff' },
  { label: 'Verde claro', value: '#f0fdf4' },
  { label: 'Violeta claro', value: '#f5f3ff' },
  { label: 'Rosa claro', value: '#fff1f2' },
];

const SHADOW_PRESETS: { label: string; value: SectionStyle['shadow'] }[] = [
  { label: 'Nenhuma', value: 'none' },
  { label: 'Suave', value: 'sm' },
  { label: 'Média', value: 'md' },
  { label: 'Grande', value: 'lg' },
  { label: 'Extra', value: 'xl' },
];

const SHADOW_CSS: Record<string, string> = {
  none: 'none',
  sm: '0 1px 3px rgba(0,0,0,0.1)',
  md: '0 4px 12px rgba(0,0,0,0.1)',
  lg: '0 10px 30px rgba(0,0,0,0.12)',
  xl: '0 20px 50px rgba(0,0,0,0.15)',
};

const ANIMATION_PRESETS: { label: string; value: SectionStyle['animation'] }[] = [
  { label: 'Nenhuma', value: 'none' },
  { label: 'Fade', value: 'fade' },
  { label: 'Subir', value: 'slide-up' },
  { label: 'Esquerda', value: 'slide-left' },
  { label: 'Bounce', value: 'bounce' },
  { label: 'Zoom', value: 'zoom' },
  { label: 'Blur', value: 'blur-in' },
  { label: 'Flip', value: 'flip' },
  { label: 'Rodar', value: 'rotate-in' },
  { label: 'Parallax', value: 'parallax' },
];

interface Props {
  style: SectionStyle;
  onUpdate: (style: SectionStyle) => void;
}

export function StyleProperties({ style, onUpdate }: Props) {
  const [aiPrompt, setAiPrompt] = useState('');
  const [generating, setGenerating] = useState(false);

  const set = <K extends keyof SectionStyle>(key: K, value: SectionStyle[K]) =>
    onUpdate({ ...style, [key]: value });

  const handleGenerateBgImage = async () => {
    if (!aiPrompt.trim()) {
      toast.error('Descreva a imagem que deseja gerar.');
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-bg-image', {
        body: { prompt: aiPrompt.trim() },
      });
      if (error) throw error;
      if (data?.error) {
        toast.error(data.error);
        return;
      }
      if (data?.url) {
        set('backgroundImage', data.url);
        setAiPrompt('');
        toast.success('Imagem de fundo gerada com sucesso!');
      }
    } catch (e) {
      console.error(e);
      toast.error('Erro ao gerar imagem. Tente novamente.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Background Color */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Cor de Fundo</Label>
        <div className="grid grid-cols-5 gap-1.5">
          {BG_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => set('backgroundColor', preset.value)}
              className={`h-8 rounded-md border-2 transition-colors ${
                (style.backgroundColor || '') === preset.value ? 'border-primary' : 'border-border'
              }`}
              style={{ backgroundColor: preset.value || 'transparent' }}
              title={preset.label}
            >
              {!preset.value && <span className="text-[10px] text-muted-foreground">Auto</span>}
            </button>
          ))}
        </div>
        <Input
          value={style.backgroundColor || ''}
          onChange={(e) => set('backgroundColor', e.target.value)}
          placeholder="Cor personalizada (hex, rgb...)"
          className="h-8 text-xs"
        />
      </div>

      {/* Background Image - upload or AI generation */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Imagem de Fundo</Label>
        <ImageUpload
          value={style.backgroundImage || ''}
          onChange={(url) => set('backgroundImage', url)}
          placeholder="Carregar imagem de fundo"
          aspectRatio="16/9"
        />
        <div className="space-y-1.5">
          <Label className="text-xs flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-primary" />
            Gerar com IA
          </Label>
          <div className="flex gap-1.5">
            <Input
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ex: paisagem abstrata azul e roxa"
              className="h-8 text-xs flex-1"
              disabled={generating}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateBgImage()}
            />
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-2.5 text-xs shrink-0"
              onClick={handleGenerateBgImage}
              disabled={generating}
            >
              {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            </Button>
          </div>
          {generating && (
            <p className="text-[10px] text-muted-foreground animate-pulse">A gerar imagem com IA…</p>
          )}
        </div>
        {style.backgroundImage && (
          <div className="space-y-1.5">
            <Label className="text-xs">Sobreposição</Label>
            <div className="grid grid-cols-4 gap-1">
              {[
                { label: 'Nenhuma', value: '' },
                { label: 'Leve', value: 'rgba(0,0,0,0.3)' },
                { label: 'Média', value: 'rgba(0,0,0,0.5)' },
                { label: 'Forte', value: 'rgba(0,0,0,0.7)' },
              ].map((preset) => (
                <button
                  key={preset.value}
                  onClick={() => set('backgroundOverlay', preset.value)}
                  className={`px-2 py-1.5 rounded text-[10px] border transition-colors ${
                    (style.backgroundOverlay || '') === preset.value
                      ? 'border-primary bg-primary/5 text-primary font-medium'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <Input
              value={style.backgroundOverlay || ''}
              onChange={(e) => set('backgroundOverlay', e.target.value)}
              placeholder="rgba(0,0,0,0.5)"
              className="h-8 text-xs"
            />
          </div>
        )}
      </div>

      {/* Padding */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Espaçamento Vertical: {style.paddingY ?? 80}px</Label>
        <Slider
          value={[style.paddingY ?? 80]}
          onValueChange={([v]) => set('paddingY', v)}
          min={0}
          max={200}
          step={4}
        />
      </div>

      {/* Opacity */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Opacidade: {style.opacity ?? 100}%</Label>
        <Slider
          value={[style.opacity ?? 100]}
          onValueChange={([v]) => set('opacity', v)}
          min={10}
          max={100}
          step={5}
        />
      </div>

      {/* Border Radius */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Raio de Borda: {style.borderRadius ?? 0}px</Label>
        <Slider
          value={[style.borderRadius ?? 0]}
          onValueChange={([v]) => set('borderRadius', v)}
          min={0}
          max={40}
          step={2}
        />
      </div>

      {/* Shadow */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Sombra</Label>
        <div className="grid grid-cols-5 gap-1.5">
          {SHADOW_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => set('shadow', preset.value)}
              className={`h-10 rounded-md border-2 transition-colors flex items-center justify-center ${
                (style.shadow || 'none') === preset.value ? 'border-primary' : 'border-border'
              }`}
            >
              <div className="w-5 h-5 bg-card rounded" style={{ boxShadow: SHADOW_CSS[preset.value || 'none'] }} />
            </button>
          ))}
        </div>
      </div>

      {/* Animation */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold">Animação de Entrada</Label>
        <div className="grid grid-cols-3 gap-1.5">
          {ANIMATION_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => set('animation', preset.value)}
              className={`px-2 py-2 rounded-md border-2 text-[11px] font-medium transition-colors ${
                (style.animation || 'none') === preset.value ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animation Duration & Delay */}
      {style.animation && style.animation !== 'none' && (
        <div className="space-y-3 pl-1 border-l-2 border-primary/20 ml-1">
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Duração: {(style.animationDuration ?? 0.6).toFixed(1)}s</Label>
            <Slider
              value={[style.animationDuration ?? 0.6]}
              onValueChange={([v]) => set('animationDuration', parseFloat(v.toFixed(1)))}
              min={0.1}
              max={3}
              step={0.1}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Atraso: {(style.animationDelay ?? 0).toFixed(1)}s</Label>
            <Slider
              value={[style.animationDelay ?? 0]}
              onValueChange={([v]) => set('animationDelay', parseFloat(v.toFixed(1)))}
              min={0}
              max={2}
              step={0.1}
            />
          </div>
        </div>
      )}

      {/* Stagger Animation */}
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold">Animação Staggered (itens)</Label>
        <Switch
          checked={!style.staggerDisabled}
          onCheckedChange={(v) => set('staggerDisabled', !v)}
        />
      </div>

      {!style.staggerDisabled && (
        <div className="space-y-3 pl-1 border-l-2 border-primary/20 ml-1">
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Duração do item: {(style.staggerDuration ?? 0.45).toFixed(2)}s</Label>
            <Slider
              value={[style.staggerDuration ?? 0.45]}
              onValueChange={([v]) => set('staggerDuration', parseFloat(v.toFixed(2)))}
              min={0.1}
              max={2}
              step={0.05}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Intervalo entre itens: {(style.staggerDelay ?? 0.1).toFixed(2)}s</Label>
            <Slider
              value={[style.staggerDelay ?? 0.1]}
              onValueChange={([v]) => set('staggerDelay', parseFloat(v.toFixed(2)))}
              min={0}
              max={0.5}
              step={0.02}
            />
          </div>
        </div>
      )}

      {/* Device Visibility */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold">Visibilidade</Label>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <Monitor className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Desktop</span>
          </div>
          <Switch checked={style.visibleDesktop !== false} onCheckedChange={(v) => set('visibleDesktop', v)} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <Smartphone className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Mobile</span>
          </div>
          <Switch checked={style.visibleMobile !== false} onCheckedChange={(v) => set('visibleMobile', v)} />
        </div>
      </div>

      {/* Mobile Overrides */}
      <div className="space-y-3 border-t border-border pt-4">
        <Label className="text-xs font-semibold flex items-center gap-1.5">
          <Smartphone className="h-3.5 w-3.5" />
          Ajustes Mobile
        </Label>
        <div className="space-y-2">
          <Label className="text-xs">Espaçamento Vertical Mobile: {style.mobilePaddingY ?? style.paddingY ?? 80}px</Label>
          <Slider
            value={[style.mobilePaddingY ?? style.paddingY ?? 80]}
            onValueChange={([v]) => set('mobilePaddingY', v)}
            min={0}
            max={200}
            step={4}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs">Escala de Fonte Mobile: {style.mobileFontScale ?? 100}%</Label>
          <Slider
            value={[style.mobileFontScale ?? 100]}
            onValueChange={([v]) => set('mobileFontScale', v)}
            min={60}
            max={120}
            step={5}
          />
        </div>
      </div>
    </div>
  );
}
