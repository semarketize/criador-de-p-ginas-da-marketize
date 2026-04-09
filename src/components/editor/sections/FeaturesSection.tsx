import { FeaturesContent, TextStyle } from '@/types/editor';
import { icons } from 'lucide-react';
import { InlineEditable } from '../InlineEditable';
import { StaggerItem } from './StaggerItem';

interface Props {
  content: FeaturesContent;
  onUpdate?: (content: FeaturesContent) => void;
  staggerDisabled?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
}

function applyTextStyle(base: React.CSSProperties, style?: TextStyle): React.CSSProperties {
  if (!style) return base;
  return {
    ...base,
    ...(style.color ? { color: style.color } : {}),
    ...(style.fontSize ? { fontSize: `${style.fontSize}px` } : {}),
    ...(style.align ? { textAlign: style.align } : {}),
  };
}

function FeatureIcon({ name, color, bgColor }: { name: string; color?: string; bgColor?: string }) {
  const Icon = (icons as any)[name];
  return Icon ? <Icon className="h-6 w-6" style={color ? { color } : undefined} /> : <span className="text-xs">{name}</span>;
}

export function FeaturesSection({ content, onUpdate, staggerDisabled, staggerDuration, staggerDelay }: Props) {
  const cols = content.columns || 3;
  const gridClass = cols === 1 ? 'grid-cols-1' : cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3';

  const set = <K extends keyof FeaturesContent>(key: K, value: FeaturesContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const updateItem = (index: number, field: string, value: string) => {
    const items = [...content.items];
    items[index] = { ...items[index], [field]: value };
    set('items', items);
  };

  const sectionBg = content.bgColor || 'hsl(var(--muted) / 0.3)';
  const sectionColor = content.textColor || undefined;
  const sectionStyle: React.CSSProperties = { backgroundColor: sectionBg, color: sectionColor };

  const iconStyle = {
    background: content.iconBgColor || 'hsl(var(--theme-primary) / 0.1)',
    color: content.iconColor || 'hsl(var(--theme-primary))',
  };

  const itemTitleStyle: React.CSSProperties = {
    fontFamily: 'var(--theme-font-display, inherit)',
    ...(content.itemTitleColor ? { color: content.itemTitleColor } : {}),
  };

  const itemDescStyle: React.CSSProperties = {
    fontFamily: 'var(--theme-font-body, inherit)',
    ...(content.itemDescColor ? { color: content.itemDescColor } : {}),
  };

  const editableTitle = onUpdate ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" className="text-2xl md:text-3xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, content.titleStyle)} />
  ) : (
    <h2 className="text-2xl md:text-3xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, content.titleStyle)}>{content.title}</h2>
  );

  const editableSubtitle = onUpdate ? (
    <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" className="mt-3 text-sm md:text-base opacity-70 max-w-2xl mx-auto" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)} multiline />
  ) : (
    <p className="mt-3 text-sm md:text-base opacity-70 max-w-2xl mx-auto" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{content.subtitle}</p>
  );

  const header = (
    <div className="text-center mb-14" style={content.titleStyle?.align ? { textAlign: content.titleStyle.align } : undefined}>
      {editableTitle}
      {editableSubtitle}
    </div>
  );

  const renderItemTitle = (item: typeof content.items[0], i: number) =>
    onUpdate ? (
      <InlineEditable value={item.title} onChange={(v) => updateItem(i, 'title', v)} as="h3" />
    ) : <>{item.title}</>;

  const renderItemDesc = (item: typeof content.items[0], i: number) =>
    onUpdate ? (
      <InlineEditable value={item.description} onChange={(v) => updateItem(i, 'description', v)} as="p" multiline />
    ) : <>{item.description}</>;

  switch (content.variant) {
    case 'icon-left':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="space-y-6">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="flex items-start gap-5">
                  <div className="shrink-0 flex items-center justify-center w-12 h-12 rounded-xl" style={iconStyle}>
                    <FeatureIcon name={item.icon} color={content.iconColor} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold" style={itemTitleStyle}>{renderItemTitle(item, i)}</h3>
                    <p className="mt-1 text-sm opacity-70" style={itemDescStyle}>{renderItemDesc(item, i)}</p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'bordered':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridClass} gap-6`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="border border-border rounded-xl p-6 hover:border-primary/40 transition-all text-center card-hover">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4" style={iconStyle}>
                    <FeatureIcon name={item.icon} color={content.iconColor} />
                  </div>
                  <h3 className="text-lg font-semibold" style={itemTitleStyle}>{renderItemTitle(item, i)}</h3>
                  <p className="mt-2 text-sm opacity-70" style={itemDescStyle}>{renderItemDesc(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'alternating':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-4xl">
            {header}
            <div className="space-y-12">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} className={`flex items-center gap-8 ${i % 2 !== 0 ? 'flex-row-reverse' : ''}`} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  <div className="shrink-0 flex items-center justify-center w-16 h-16 rounded-2xl" style={iconStyle}>
                    <FeatureIcon name={item.icon} color={content.iconColor} />
                  </div>
                  <div className={i % 2 !== 0 ? 'text-right' : ''}>
                    <h3 className="text-xl font-semibold" style={itemTitleStyle}>{renderItemTitle(item, i)}</h3>
                    <p className="mt-2 opacity-70" style={itemDescStyle}>{renderItemDesc(item, i)}</p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'list':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl">
            {header}
            <div className="space-y-4">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border/50 card-hover">
                  <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-lg" style={iconStyle}>
                    <FeatureIcon name={item.icon} color={content.iconColor} />
                  </div>
                  <div>
                    <h3 className="font-semibold" style={itemTitleStyle}>{renderItemTitle(item, i)}</h3>
                    <p className="text-sm opacity-70" style={itemDescStyle}>{renderItemDesc(item, i)}</p>
                  </div>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cards':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridClass} gap-6`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="bg-card rounded-xl p-6 shadow-sm border border-border/50 text-center card-hover">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5" style={iconStyle}>
                    <FeatureIcon name={item.icon} color={content.iconColor} />
                  </div>
                  <h3 className="text-lg font-semibold" style={itemTitleStyle}>{renderItemTitle(item, i)}</h3>
                  <p className="mt-2 text-sm opacity-70" style={itemDescStyle}>{renderItemDesc(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'grid':
    default:
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className={`grid grid-cols-1 ${gridClass} gap-8`}>
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4" style={iconStyle}>
                    <FeatureIcon name={item.icon} color={content.iconColor} />
                  </div>
                  <h3 className="text-lg font-semibold" style={itemTitleStyle}>{renderItemTitle(item, i)}</h3>
                  <p className="mt-2 text-sm opacity-70" style={itemDescStyle}>{renderItemDesc(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );
  }
}
