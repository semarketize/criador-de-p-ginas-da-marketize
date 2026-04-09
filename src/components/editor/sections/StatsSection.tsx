import { StatsContent } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';
import { CSSProperties } from 'react';
import { StaggerItem } from './StaggerItem';

interface Props {
  content: StatsContent;
  onUpdate?: (content: StatsContent) => void;
  staggerDisabled?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
}

export function StatsSection({ content, onUpdate, staggerDisabled, staggerDuration, staggerDelay }: Props) {
  const set = <K extends keyof StatsContent>(key: K, value: StatsContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const updateItem = (index: number, field: string, value: string) => {
    const items = [...content.items];
    items[index] = { ...items[index], [field]: value };
    set('items', items);
  };

  const sectionStyle: CSSProperties = {
    ...(content.bgColor ? { backgroundColor: content.bgColor } : {}),
    ...(content.textColor ? { color: content.textColor } : {}),
  };

  const titleDynamic: CSSProperties = {
    fontFamily: 'var(--theme-font-display, inherit)',
    color: content.titleStyle?.color || undefined,
    fontSize: content.titleStyle?.fontSize ? `${content.titleStyle.fontSize}px` : undefined,
    textAlign: content.titleStyle?.align || undefined,
    fontWeight: content.titleStyle?.fontWeight || undefined,
  };

  const subtitleDynamic: CSSProperties = {
    color: content.subtitleStyle?.color || undefined,
    fontSize: content.subtitleStyle?.fontSize ? `${content.subtitleStyle.fontSize}px` : undefined,
    textAlign: content.subtitleStyle?.align || undefined,
    fontWeight: content.subtitleStyle?.fontWeight || undefined,
  };

  const editableTitle = onUpdate && content.title ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" className="text-3xl font-bold" style={titleDynamic} />
  ) : content.title ? (
    <h2 className="text-3xl font-bold" style={titleDynamic}>{content.title}</h2>
  ) : null;

  const editableSubtitle = onUpdate && content.subtitle ? (
    <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" className="mt-3 opacity-70" style={subtitleDynamic} multiline />
  ) : content.subtitle ? (
    <p className="mt-3 opacity-70" style={subtitleDynamic}>{content.subtitle}</p>
  ) : null;

  const renderValue = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.value} onChange={(v) => updateItem(i, 'value', v)} as="span" /> : <>{item.value}</>;

  const renderLabel = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.label} onChange={(v) => updateItem(i, 'label', v)} as="span" /> : <>{item.label}</>;

  const renderItem = (item: typeof content.items[0], i: number) => (
    <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="text-center">
      <div className="text-3xl md:text-4xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>
        {item.prefix}{renderValue(item, i)}{item.suffix}
      </div>
      <div className="mt-2 text-sm opacity-60" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
        {renderLabel(item, i)}
      </div>
    </StaggerItem>
  );

  switch (content.variant) {
    case 'cards':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-6xl">
            {(editableTitle || editableSubtitle) && (
              <div className="text-center mb-12">{editableTitle}{editableSubtitle}</div>
            )}
            <div className={`grid gap-6 grid-cols-2 md:grid-cols-${Math.min(content.items.length, 4)}`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="bg-card border border-border rounded-xl p-8 text-center shadow-sm card-hover">
                  <div className="text-3xl md:text-4xl font-bold" style={{ color: 'hsl(var(--theme-primary))', fontFamily: 'var(--theme-font-display, inherit)' }}>
                    {item.prefix}{renderValue(item, i)}{item.suffix}
                  </div>
                  <div className="mt-2 text-sm opacity-60">{renderLabel(item, i)}</div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'centered':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-4xl text-center">
            {editableTitle}
            {editableSubtitle && <div className="text-lg">{editableSubtitle}</div>}
            <div className="mt-12 flex flex-wrap justify-center gap-12 md:gap-20">
              {content.items.map((item, i) => renderItem(item, i))}
            </div>
          </div>
        </section>
      );

    case 'gradient':
      return (
        <section className="relative py-20 px-6 overflow-hidden">
          <div className="absolute inset-0" style={{ background: content.bgColor || 'linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-primary) / 0.7))' }} />
          <div className="relative mx-auto max-w-6xl text-center">
            {editableTitle && <h2 className="text-3xl font-bold" style={{ ...titleDynamic, color: content.titleStyle?.color || content.textColor || 'hsl(var(--theme-primary-fg))' }}>{onUpdate ? <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="span" /> : content.title}</h2>}
            {content.subtitle && <p className="mt-3 text-lg" style={{ ...subtitleDynamic, color: content.subtitleStyle?.color || content.textColor || 'hsl(var(--theme-primary-fg) / 0.8)' }}>{onUpdate ? <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="span" multiline /> : content.subtitle}</p>}
            <div className={`mt-12 grid gap-8 grid-cols-2 md:grid-cols-${Math.min(content.items.length, 4)}`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="text-center">
                  <div className="text-3xl md:text-5xl font-bold" style={{ color: content.textColor || 'hsl(var(--theme-primary-fg))' }}>
                    {item.prefix}{renderValue(item, i)}{item.suffix}
                  </div>
                  <div className="mt-2 text-sm" style={{ color: content.textColor ? undefined : 'hsl(var(--theme-primary-fg) / 0.7)' }}>{renderLabel(item, i)}</div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'inline':
    default:
      return (
        <section className="py-16 px-6" style={{ backgroundColor: content.bgColor || 'hsl(var(--muted) / 0.3)', ...(content.textColor ? { color: content.textColor } : {}) }}>
          <div className="mx-auto max-w-6xl">
            {(editableTitle || editableSubtitle) && (
              <div className="text-center mb-12">{editableTitle}{editableSubtitle}</div>
            )}
            <div className={`grid gap-8 grid-cols-2 md:grid-cols-${Math.min(content.items.length, 4)}`}>
              {content.items.map((item, i) => renderItem(item, i))}
            </div>
          </div>
        </section>
      );
  }
}
