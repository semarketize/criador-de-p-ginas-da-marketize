import { TestimonialsContent } from '@/types/editor';
import { Quote } from 'lucide-react';
import { InlineEditable } from '../InlineEditable';
import { CSSProperties } from 'react';
import { StaggerItem } from './StaggerItem';

interface Props {
  content: TestimonialsContent;
  onUpdate?: (content: TestimonialsContent) => void;
  staggerDisabled?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
}

function Avatar({ item }: { item: { author: string; avatarUrl?: string } }) {
  if (item.avatarUrl) {
    return <img src={item.avatarUrl} alt={item.author} className="w-10 h-10 rounded-full object-cover" />;
  }
  return (
    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium shrink-0" style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}>
      {item.author.charAt(0)}
    </div>
  );
}

export function TestimonialsSection({ content, onUpdate, staggerDisabled, staggerDuration, staggerDelay }: Props) {
  const set = <K extends keyof TestimonialsContent>(key: K, value: TestimonialsContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const updateItem = (index: number, field: string, value: string) => {
    const items = [...content.items];
    items[index] = { ...items[index], [field]: value };
    set('items', items);
  };

  const sectionBg = content.bgColor || 'hsl(var(--muted) / 0.3)';
  const sectionColor = content.textColor || undefined;
  const sectionStyle: CSSProperties = { backgroundColor: sectionBg, color: sectionColor };

  const titleDynamic: CSSProperties = {
    fontFamily: 'var(--theme-font-display, inherit)',
    color: content.titleStyle?.color || undefined,
    fontSize: content.titleStyle?.fontSize ? `${content.titleStyle.fontSize}px` : undefined,
    textAlign: content.titleStyle?.align || undefined,
    fontWeight: content.titleStyle?.fontWeight || undefined,
  };

  const editableTitle = onUpdate ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" className="text-2xl md:text-3xl font-bold" style={titleDynamic} />
  ) : (
    <h2 className="text-2xl md:text-3xl font-bold" style={titleDynamic}>{content.title}</h2>
  );

  const header = <div className="text-center mb-14">{editableTitle}</div>;

  const renderQuote = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.quote} onChange={(v) => updateItem(i, 'quote', v)} as="span" multiline /> : <>{item.quote}</>;

  const renderAuthor = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.author} onChange={(v) => updateItem(i, 'author', v)} as="span" /> : <>{item.author}</>;

  const renderRole = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.role} onChange={(v) => updateItem(i, 'role', v)} as="span" /> : <>{item.role}</>;

  switch (content.variant) {
    case 'simple':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl">
            {header}
            <div className="space-y-8">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="text-center">
                  <p className="text-lg italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{renderQuote(item, i)}"</p>
                  <div className="mt-4 flex items-center justify-center gap-3">
                    <Avatar item={item} />
                    <div className="text-left">
                      <p className="text-sm font-medium">{renderAuthor(item, i)}</p>
                      <p className="text-xs opacity-60">{renderRole(item, i)}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'large-quote':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            {content.items.length > 0 && (
              <div className="mb-10 text-center">
                <Quote className="h-10 w-10 mx-auto mb-4" style={{ color: 'hsl(var(--theme-primary) / 0.3)' }} />
                <p className="text-2xl md:text-3xl italic max-w-3xl mx-auto" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
                  "{renderQuote(content.items[0], 0)}"
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <Avatar item={content.items[0]} />
                  <div className="text-left">
                    <p className="font-medium">{renderAuthor(content.items[0], 0)}</p>
                    <p className="text-sm opacity-60">{renderRole(content.items[0], 0)}</p>
                  </div>
                </div>
              </div>
            )}
            {content.items.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                {content.items.slice(1).map((item, i) => (
                  <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="bg-card rounded-xl p-5 border border-border/50 card-hover">
                    <p className="text-sm italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{renderQuote(item, i + 1)}"</p>
                    <div className="mt-3 flex items-center gap-3">
                      <Avatar item={item} />
                      <div>
                        <p className="text-sm font-medium">{renderAuthor(item, i + 1)}</p>
                        <p className="text-xs opacity-60">{renderRole(item, i + 1)}</p>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </div>
            )}
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-20 px-6" style={{ ...(content.bgColor ? { backgroundColor: content.bgColor } : {}), color: sectionColor }}>
          <div className="mx-auto max-w-4xl">
            {header}
            <div className="space-y-6">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} className="border-l-2 pl-6" style={{ borderColor: 'hsl(var(--theme-primary) / 0.3)' }} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  <p className="italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{renderQuote(item, i)}"</p>
                  <p className="mt-2 text-sm opacity-60">— {renderAuthor(item, i)}, {renderRole(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'grid': {
      const cols = content.columns || 3;
      const gridCls = cols === 1 ? 'grid-cols-1' : cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3';
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridCls} gap-5`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="bg-card rounded-xl p-5 shadow-sm border border-border/50 card-hover">
                  <Quote className="h-4 w-4 mb-2" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
                  <p className="text-sm italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{renderQuote(item, i)}"</p>
                  <div className="mt-3 flex items-center gap-2">
                    <Avatar item={item} />
                    <div>
                      <p className="text-xs font-medium">{renderAuthor(item, i)}</p>
                      <p className="text-xs opacity-60">{renderRole(item, i)}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );
    }
    case 'carousel':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-4xl">
            {header}
            <div className="relative overflow-hidden">
              <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
                {content.items.map((item, i) => (
                  <div key={i} className="min-w-[300px] md:min-w-[400px] snap-center bg-card rounded-xl p-6 shadow-sm border border-border/50 flex-shrink-0">
                    <Quote className="h-5 w-5 mb-3" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
                    <p className="italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{renderQuote(item, i)}"</p>
                    <div className="mt-4 flex items-center gap-3">
                      <Avatar item={item} />
                      <div>
                        <p className="text-sm font-medium">{renderAuthor(item, i)}</p>
                        <p className="text-xs opacity-60">{renderRole(item, i)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      );

    case 'cards':
    default: {
      const cardCols = content.columns || 2;
      const cardGridCls = cardCols === 1 ? 'grid-cols-1' : cardCols === 3 ? 'md:grid-cols-3' : cardCols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-2';
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${cardGridCls} gap-6`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="bg-card rounded-xl p-6 shadow-sm border border-border/50 card-hover">
                  <Quote className="h-5 w-5 mb-3" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
                  <p className="italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{renderQuote(item, i)}"</p>
                  <div className="mt-4 flex items-center gap-3">
                    <Avatar item={item} />
                    <div>
                      <p className="text-sm font-medium">{renderAuthor(item, i)}</p>
                      <p className="text-xs opacity-60">{renderRole(item, i)}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );
    }
  }
}
