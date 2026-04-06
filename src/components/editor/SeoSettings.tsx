import { PageSeo } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ImageUpload } from './ImageUpload';
import { Separator } from '@/components/ui/separator';

interface Props {
  seo: PageSeo;
  onChange: (seo: PageSeo) => void;
}

const sanitizeTrackingId = (value: string) => value.replace(/[^a-zA-Z0-9\-_]/g, '');

export function SeoSettings({ seo, onChange }: Props) {
  const set = <K extends keyof PageSeo>(key: K, value: PageSeo[K]) =>
    onChange({ ...seo, [key]: value });

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-xs">Meta Título</Label>
        <Input
          value={seo.metaTitle || ''}
          onChange={(e) => set('metaTitle', e.target.value)}
          placeholder="Título para motores de busca"
          className="mt-1"
          maxLength={60}
        />
        <p className="text-[10px] text-muted-foreground mt-0.5">{(seo.metaTitle || '').length}/60 caracteres</p>
      </div>

      <div>
        <Label className="text-xs">Meta Descrição</Label>
        <Textarea
          value={seo.metaDescription || ''}
          onChange={(e) => set('metaDescription', e.target.value)}
          placeholder="Descrição para motores de busca e redes sociais"
          className="mt-1 min-h-[60px]"
          maxLength={160}
        />
        <p className="text-[10px] text-muted-foreground mt-0.5">{(seo.metaDescription || '').length}/160 caracteres</p>
      </div>

      <div>
        <Label className="text-xs">Imagem de Partilha (og:image)</Label>
        <ImageUpload value={seo.ogImage || ''} onChange={(v) => set('ogImage', v)} />
        <p className="text-[10px] text-muted-foreground mt-0.5">Recomendado: 1200×630px</p>
      </div>

      <Separator className="my-4" />

      <p className="text-xs font-semibold text-foreground">Tracking & Analytics</p>

      <div>
        <Label className="text-xs">Facebook Pixel ID</Label>
        <Input
          value={seo.facebookPixelId || ''}
          onChange={(e) => set('facebookPixelId', sanitizeTrackingId(e.target.value))}
          placeholder="123456789012345"
          className="mt-1"
          maxLength={20}
        />
        <p className="text-[10px] text-muted-foreground mt-0.5">
          Encontre em Meta Events Manager → Pixel → Definições
        </p>
      </div>

      <div>
        <Label className="text-xs">Google Analytics ID</Label>
        <Input
          value={seo.googleAnalyticsId || ''}
          onChange={(e) => set('googleAnalyticsId', sanitizeTrackingId(e.target.value))}
          placeholder="G-XXXXXXXXXX"
          className="mt-1"
          maxLength={20}
        />
        <p className="text-[10px] text-muted-foreground mt-0.5">
          Encontre em Google Analytics → Admin → Fluxos de dados
        </p>
      </div>

      <div>
        <Label className="text-xs">Google Tag Manager ID</Label>
        <Input
          value={seo.gtmId || ''}
          onChange={(e) => set('gtmId', sanitizeTrackingId(e.target.value))}
          placeholder="GTM-XXXXXXX"
          className="mt-1"
          maxLength={20}
        />
        <p className="text-[10px] text-muted-foreground mt-0.5">
          Encontre em Google Tag Manager → Admin → Informações do contentor
        </p>
      </div>
    </div>
  );
}
