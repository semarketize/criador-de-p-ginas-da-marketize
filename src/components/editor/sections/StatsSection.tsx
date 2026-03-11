import { StatsContent } from '@/types/editor';

interface Props {
  content: StatsContent;
}

export function StatsSection({ content }: Props) {
  const renderItem = (item: StatsContent['items'][0], i: number) => (
    <div key={i} className="text-center">
      <div className="text-3xl md:text-4xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>
        {item.prefix}{item.value}{item.suffix}
      </div>
      <div className="mt-2 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
        {item.label}
      </div>
    </div>
  );

  switch (content.variant) {
    case 'cards':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-6xl">
            {content.title && (
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
                {content.subtitle && <p className="mt-3 text-muted-foreground">{content.subtitle}</p>}
              </div>
            )}
            <div className={`grid gap-6 grid-cols-2 md:grid-cols-${Math.min(content.items.length, 4)}`}>
              {content.items.map((item, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-8 text-center shadow-sm">
                  <div className="text-3xl md:text-4xl font-bold" style={{ color: 'hsl(var(--theme-primary))', fontFamily: 'var(--theme-font-display, inherit)' }}>
                    {item.prefix}{item.value}{item.suffix}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'centered':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
            {content.subtitle && <p className="mt-3 text-muted-foreground text-lg">{content.subtitle}</p>}
            <div className="mt-12 flex flex-wrap justify-center gap-12 md:gap-20">
              {content.items.map((item, i) => renderItem(item, i))}
            </div>
          </div>
        </section>
      );

    case 'gradient':
      return (
        <section className="relative py-20 px-6 overflow-hidden">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-primary) / 0.7))' }} />
          <div className="relative mx-auto max-w-6xl text-center">
            <h2 className="text-3xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary-fg))' }}>{content.title}</h2>
            {content.subtitle && <p className="mt-3 text-lg" style={{ color: 'hsl(var(--theme-primary-fg) / 0.8)' }}>{content.subtitle}</p>}
            <div className={`mt-12 grid gap-8 grid-cols-2 md:grid-cols-${Math.min(content.items.length, 4)}`}>
              {content.items.map((item, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-5xl font-bold" style={{ color: 'hsl(var(--theme-primary-fg))' }}>
                    {item.prefix}{item.value}{item.suffix}
                  </div>
                  <div className="mt-2 text-sm" style={{ color: 'hsl(var(--theme-primary-fg) / 0.7)' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'inline':
    default:
      return (
        <section className="py-16 px-6 bg-muted/30">
          <div className="mx-auto max-w-6xl">
            {content.title && (
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
                {content.subtitle && <p className="mt-3 text-muted-foreground">{content.subtitle}</p>}
              </div>
            )}
            <div className={`grid gap-8 grid-cols-2 md:grid-cols-${Math.min(content.items.length, 4)}`}>
              {content.items.map((item, i) => renderItem(item, i))}
            </div>
          </div>
        </section>
      );
  }
}
