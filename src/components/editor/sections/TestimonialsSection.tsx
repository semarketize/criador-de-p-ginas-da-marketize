import { TestimonialsContent } from '@/types/editor';
import { Quote } from 'lucide-react';

interface Props {
  content: TestimonialsContent;
}

export function TestimonialsSection({ content }: Props) {
  return (
    <section className="py-20 px-6 bg-muted/30">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {content.items.map((item, i) => (
            <div key={i} className="bg-card rounded-xl p-6 shadow-sm border border-border/50">
              <Quote className="h-5 w-5 mb-3" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
              <p className="text-foreground italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
              <div className="mt-4 flex items-center gap-3">
                {item.avatarUrl ? (
                  <img src={item.avatarUrl} alt={item.author} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium shrink-0"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    {item.author.charAt(0)}
                  </div>
                )}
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
