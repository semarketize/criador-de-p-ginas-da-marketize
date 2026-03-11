import { TestimonialsContent } from '@/types/editor';
import { Quote } from 'lucide-react';

interface Props {
  content: TestimonialsContent;
}

function Avatar({ item }: { item: { author: string; avatarUrl?: string } }) {
  if (item.avatarUrl) {
    return <img src={item.avatarUrl} alt={item.author} className="w-10 h-10 rounded-full object-cover" />;
  }
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium shrink-0"
      style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
    >
      {item.author.charAt(0)}
    </div>
  );
}

export function TestimonialsSection({ content }: Props) {
  const header = (
    <div className="text-center mb-14">
      <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
    </div>
  );

  switch (content.variant) {
    case 'simple':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-3xl">
            {header}
            <div className="space-y-8">
              {content.items.map((item, i) => (
                <div key={i} className="text-center">
                  <p className="text-lg italic text-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
                  <div className="mt-4 flex items-center justify-center gap-3">
                    <Avatar item={item} />
                    <div className="text-left">
                      <p className="text-sm font-medium text-foreground">{item.author}</p>
                      <p className="text-xs text-muted-foreground">{item.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'large-quote':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            {content.items.length > 0 && (
              <div className="mb-10 text-center">
                <Quote className="h-10 w-10 mx-auto mb-4" style={{ color: 'hsl(var(--theme-primary) / 0.3)' }} />
                <p className="text-2xl md:text-3xl italic text-foreground max-w-3xl mx-auto" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
                  "{content.items[0].quote}"
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <Avatar item={content.items[0]} />
                  <div className="text-left">
                    <p className="font-medium text-foreground">{content.items[0].author}</p>
                    <p className="text-sm text-muted-foreground">{content.items[0].role}</p>
                  </div>
                </div>
              </div>
            )}
            {content.items.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                {content.items.slice(1).map((item, i) => (
                  <div key={i} className="bg-card rounded-xl p-5 border border-border/50">
                    <p className="text-sm italic text-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
                    <div className="mt-3 flex items-center gap-3">
                      <Avatar item={item} />
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.author}</p>
                        <p className="text-xs text-muted-foreground">{item.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-4xl">
            {header}
            <div className="space-y-6">
              {content.items.map((item, i) => (
                <div key={i} className="border-l-2 pl-6" style={{ borderColor: 'hsl(var(--theme-primary) / 0.3)' }}>
                  <p className="text-foreground italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
                  <p className="mt-2 text-sm text-muted-foreground">— {item.author}, {item.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'grid':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {content.items.map((item, i) => (
                <div key={i} className="bg-card rounded-xl p-5 shadow-sm border border-border/50">
                  <Quote className="h-4 w-4 mb-2" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
                  <p className="text-sm text-foreground italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
                  <div className="mt-3 flex items-center gap-2">
                    <Avatar item={item} />
                    <div>
                      <p className="text-xs font-medium text-foreground">{item.author}</p>
                      <p className="text-xs text-muted-foreground">{item.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cards':
    default:
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.items.map((item, i) => (
                <div key={i} className="bg-card rounded-xl p-6 shadow-sm border border-border/50">
                  <Quote className="h-5 w-5 mb-3" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
                  <p className="text-foreground italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
                  <div className="mt-4 flex items-center gap-3">
                    <Avatar item={item} />
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.author}</p>
                      <p className="text-xs text-muted-foreground">{item.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
  }
}
