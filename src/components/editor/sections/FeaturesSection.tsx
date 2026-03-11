import { FeaturesContent } from '@/types/editor';
import { icons } from 'lucide-react';

interface Props {
  content: FeaturesContent;
}

function FeatureIcon({ name }: { name: string }) {
  const Icon = (icons as any)[name];
  return Icon ? <Icon className="h-6 w-6" /> : <span className="text-xs">{name}</span>;
}

export function FeaturesSection({ content }: Props) {
  const cols = content.columns || 3;
  const gridClass = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3';

  const header = (
    <div className="text-center mb-14">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
      <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{content.subtitle}</p>
    </div>
  );

  switch (content.variant) {
    case 'icon-left':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="space-y-6">
              {content.items.map((item, i) => (
                <div key={i} className="flex items-start gap-5">
                  <div
                    className="shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    <FeatureIcon name={item.icon} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'bordered':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridClass} gap-6`}>
              {content.items.map((item, i) => (
                <div key={i} className="border border-border rounded-xl p-6 hover:border-primary/40 hover:shadow-md transition-all text-center">
                  <div
                    className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    <FeatureIcon name={item.icon} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'alternating':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-4xl">
            {header}
            <div className="space-y-12">
              {content.items.map((item, i) => (
                <div key={i} className={`flex items-center gap-8 ${i % 2 !== 0 ? 'flex-row-reverse' : ''}`}>
                  <div
                    className="shrink-0 flex items-center justify-center w-16 h-16 rounded-2xl"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    <FeatureIcon name={item.icon} />
                  </div>
                  <div className={i % 2 !== 0 ? 'text-right' : ''}>
                    <h3 className="text-xl font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                    <p className="mt-2 text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'list':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-3xl">
            {header}
            <div className="space-y-4">
              {content.items.map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border/50">
                  <div
                    className="shrink-0 flex items-center justify-center w-10 h-10 rounded-lg"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    <FeatureIcon name={item.icon} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                    <p className="text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cards':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridClass} gap-6`}>
              {content.items.map((item, i) => (
                <div key={i} className="bg-card rounded-xl p-6 shadow-sm border border-border/50 text-center">
                  <div
                    className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    <FeatureIcon name={item.icon} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'grid':
    default:
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridClass} gap-8`}>
              {content.items.map((item, i) => (
                <div key={i} className="text-center">
                  <div
                    className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    <FeatureIcon name={item.icon} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
  }
}
