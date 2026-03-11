import { FeaturesContent } from '@/types/editor';
import { icons } from 'lucide-react';

interface Props {
  content: FeaturesContent;
}

export function FeaturesSection({ content }: Props) {
  const cols = content.columns || 3;
  const gridClass = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3';

  return (
    <section className="py-20 px-6 bg-muted/30">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{content.subtitle}</p>
        </div>

        <div className={`grid grid-cols-1 ${gridClass} gap-8`}>
          {content.items.map((item, i) => {
            const Icon = (icons as any)[item.icon];
            return (
              <div key={i} className="text-center">
                <div
                  className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
                  style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                >
                  {Icon ? <Icon className="h-6 w-6" /> : <span className="text-xs">{item.icon}</span>}
                </div>
                <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
