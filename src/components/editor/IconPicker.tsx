import { useState, useMemo } from 'react';
import { icons } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';

const ALL_ICON_NAMES = Object.keys(icons);

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function IconPicker({ value, onChange }: Props) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const CurrentIcon = (icons as any)[value];

  const filtered = useMemo(() => {
    if (!search) return ALL_ICON_NAMES.slice(0, 80);
    const q = search.toLowerCase();
    return ALL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q)).slice(0, 80);
  }, [search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2 h-8 px-3 w-full border border-input rounded-md bg-background text-sm hover:bg-muted transition-colors">
          {CurrentIcon ? <CurrentIcon className="h-4 w-4 shrink-0" /> : <span className="text-xs">{value}</span>}
          <span className="text-xs truncate flex-1 text-left">{value}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="start">
        <div className="p-2 border-b border-border">
          <Input
            placeholder="Pesquisar ícone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 text-xs"
            autoFocus
          />
        </div>
        <ScrollArea className="h-[240px]">
          <div className="grid grid-cols-6 gap-1 p-2">
            {filtered.map((name) => {
              const Icon = (icons as any)[name];
              if (!Icon) return null;
              return (
                <button
                  key={name}
                  onClick={() => { onChange(name); setOpen(false); setSearch(''); }}
                  className={`flex items-center justify-center h-10 w-full rounded-md transition-colors hover:bg-muted ${
                    value === name ? 'bg-primary/10 ring-1 ring-primary' : ''
                  }`}
                  title={name}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <p className="text-center text-xs text-muted-foreground py-8">Nenhum ícone encontrado</p>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
