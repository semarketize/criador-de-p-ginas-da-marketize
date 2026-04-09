import { HeroContent } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from '@/components/editor/ImageUpload';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

interface Props {
  content: HeroContent;
  onUpdate: (content: HeroContent) => void;
}

export function HeroProperties({ content, onUpdate }: Props) {
  const set = <K extends keyof HeroContent>(key: K, value: HeroContent[K]) =>
    onUpdate({ ...content, [key]: value });

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Título</Label>
        <Input value={content.title} onChange={(e) => set('title', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Subtítulo</Label>
        <Textarea value={content.subtitle} onChange={(e) => set('subtitle', e.target.value)} rows={3} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Texto do Botão</Label>
        <Input value={content.ctaText} onChange={(e) => set('ctaText', e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Link do Botão</Label>
        <Input value={content.ctaLink} onChange={(e) => set('ctaLink', e.target.value)} placeholder="https://..." />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Variante</Label>
        <Select value={content.variant} onValueChange={(v) => set('variant', v as HeroContent['variant'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="centered">Centrado</SelectItem>
            <SelectItem value="split">Dividido</SelectItem>
            <SelectItem value="minimal">Minimalista</SelectItem>
            <SelectItem value="gradient">Gradiente</SelectItem>
            <SelectItem value="full-image">Imagem de Fundo</SelectItem>
            <SelectItem value="video-bg">Fundo Escuro</SelectItem>
            <SelectItem value="hero-video">Com Vídeo</SelectItem>
            <SelectItem value="hero-stats">Com Estatísticas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Logo */}
      <div className="space-y-1.5">
        <Label className="text-xs">Logo (acima do título)</Label>
        <ImageUpload value={content.logoUrl} onChange={(url) => set('logoUrl', url)} placeholder="Logo do Hero" aspectRatio="auto" />
      </div>
      {content.logoUrl && (
        <div className="space-y-1.5">
          <Label className="text-xs">Tamanho do logo: {content.logoSize || 48}px</Label>
          <Slider value={[content.logoSize || 48]} onValueChange={([v]) => set('logoSize', v)} min={20} max={120} step={4} />
        </div>
      )}

      {/* Image Mode */}
      <div className="space-y-1.5">
        <Label className="text-xs">Ajuste da Imagem</Label>
        <Select value={content.imageMode || 'cover'} onValueChange={(v) => set('imageMode', v as HeroContent['imageMode'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="cover">Preencher</SelectItem>
            <SelectItem value="contain">Conter (sem corte)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Image Position */}
      <div className="space-y-1.5">
        <Label className="text-xs">Posição da Imagem</Label>
        <Select value={content.imagePosition || 'right'} onValueChange={(v) => set('imagePosition', v as HeroContent['imagePosition'])}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="right">Direita</SelectItem>
            <SelectItem value="left">Esquerda</SelectItem>
            <SelectItem value="below">Abaixo</SelectItem>
            <SelectItem value="background">Fundo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Imagem</Label>
        <ImageUpload value={content.imageUrl} onChange={(url) => set('imageUrl', url)} placeholder="Imagem do Hero" aspectRatio={content.imageMode === 'contain' ? 'auto' : '4/3'} objectFit={content.imageMode || 'cover'} />
      </div>
      {content.variant === 'hero-video' && (
        <div className="space-y-1.5">
          <Label className="text-xs">URL do Vídeo (YouTube)</Label>
          <Input value={content.videoUrl || ''} onChange={(e) => set('videoUrl', e.target.value)} placeholder="https://youtube.com/watch?v=..." />
        </div>
      )}
    </div>
  );
}
