import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  label: string;
  value?: string;
  defaultValue?: string;
  onChange: (value: string | undefined) => void;
}

export function ColorControl({ label, value, defaultValue = '#000000', onChange }: Props) {
  return (
    <div className="space-y-1">
      <Label className="text-[10px] text-muted-foreground">{label}</Label>
      <div className="flex gap-1">
        <Input
          type="color"
          value={value || defaultValue}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-10 p-0.5 cursor-pointer"
        />
        {value && (
          <button
            onClick={() => onChange(undefined)}
            className="h-7 px-1.5 text-[10px] rounded border border-border text-muted-foreground hover:bg-muted"
            title="Resetar"
          >
            Auto
          </button>
        )}
      </div>
    </div>
  );
}
