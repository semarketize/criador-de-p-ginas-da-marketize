import { SectionStyle } from '@/types/editor';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  style: SectionStyle;
  onUpdate: (style: SectionStyle) => void;
}

export function AdvancedProperties({ style, onUpdate }: Props) {
  const set = <K extends keyof SectionStyle>(key: K, value: SectionStyle[K]) =>
    onUpdate({ ...style, [key]: value });

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">ID da Secção (âncora)</Label>
        <Input
          value={style.anchorId || ''}
          onChange={(e) => set('anchorId', e.target.value)}
          placeholder="ex: sobre-nos"
          className="h-8 text-xs"
        />
        <p className="text-[10px] text-muted-foreground">Use para links âncora: #sobre-nos</p>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Classes CSS Personalizadas</Label>
        <Input
          value={style.customClass || ''}
          onChange={(e) => set('customClass', e.target.value)}
          placeholder="classe1 classe2"
          className="h-8 text-xs"
        />
      </div>
    </div>
  );
}
