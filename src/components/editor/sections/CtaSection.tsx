import { CtaContent, TextStyle } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';

interface Props {
  content: CtaContent;
  onUpdate?: (content: CtaContent) => void;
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

export function CtaSection({ content, onUpdate }: Props) {
  const set = <K extends keyof CtaContent>(key: K, value: CtaContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const title = onUpdate ? <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" /> : <>{content.title}</>;
  const subtitle = onUpdate ? <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" multiline /> : <>{content.subtitle}</>;
  const btnText = onUpdate ? <InlineEditable value={content.buttonText} onChange={(v) => set('buttonText', v)} as="span" /> : <>{content.buttonText}</>;

  const btnStyle: React.CSSProperties = {
    background: content.buttonStyle?.bgColor || 'hsl(var(--theme-primary))',
    color: content.buttonStyle?.textColor || 'hsl(var(--theme-primary-fg))',
    borderRadius: content.buttonStyle?.borderRadius ?? 8,
  };

  const sectionStyle: React.CSSProperties = {
    ...(content.bgColor ? { backgroundColor: content.bgColor } : {}),
    ...(content.textColor ? { color: content.textColor } : {}),
  };

  switch (content.variant) {
    case 'card':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-2xl text-center bg-card border border-border rounded-2xl p-12 shadow-lg">
            <h2 className="text-xl md:text-2xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, content.titleStyle)}>{title}</h2>
            <p className="mt-4 opacity-70" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{subtitle}</p>
            <div className="mt-8">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium transition-colors hover:opacity-90" style={btnStyle}>{btnText}</a>
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-16 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, content.titleStyle)}>{title}</h2>
            <p className="mt-3 opacity-70" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{subtitle}</p>
            <div className="mt-6">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-10 px-6 text-sm font-medium rounded-lg border border-border hover:bg-muted transition-colors">{btnText}</a>
            </div>
          </div>
        </section>
      );

    case 'gradient':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-4xl text-center rounded-2xl p-12 md:p-16" style={{ background: content.bgColor || `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-primary) / 0.7))` }}>
            <h2 className="text-xl md:text-2xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)', color: content.textColor || 'hsl(var(--theme-primary-fg))' }, content.titleStyle)}>{title}</h2>
            <p className="mt-4 text-lg" style={applyTextStyle({ color: content.textColor ? undefined : 'hsl(var(--theme-primary-fg) / 0.8)', fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{subtitle}</p>
            <div className="mt-8">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors">{btnText}</a>
            </div>
          </div>
        </section>
      );

    case 'floating':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl text-center bg-card rounded-3xl p-10 md:p-14 shadow-2xl border border-border/50 -mt-4">
            <h2 className="text-xl md:text-2xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, content.titleStyle)}>{title}</h2>
            <p className="mt-4 opacity-70" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{subtitle}</p>
            <div className="mt-8">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-full transition-colors hover:opacity-90" style={btnStyle}>{btnText}</a>
            </div>
          </div>
        </section>
      );

    case 'split-image':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-0 rounded-2xl overflow-hidden border border-border">
            <div className="p-10 md:p-14 flex flex-col justify-center" style={{ background: content.bgColor || content.buttonStyle?.bgColor || 'hsl(var(--theme-primary))' }}>
              <h2 className="text-xl md:text-2xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)', color: content.textColor || 'hsl(var(--theme-primary-fg))' }, content.titleStyle)}>{title}</h2>
              <p className="mt-4 text-base" style={applyTextStyle({ color: content.textColor ? undefined : 'hsl(var(--theme-primary-fg) / 0.8)', fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{subtitle}</p>
              <div className="mt-8">
                <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors">{btnText}</a>
              </div>
            </div>
            <div className="bg-muted flex items-center justify-center p-12">
              <div className="text-6xl opacity-20">🚀</div>
            </div>
          </div>
        </section>
      );

    case 'banner':
    default:
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl text-center rounded-2xl p-12 md:p-16" style={{ background: content.bgColor || content.buttonStyle?.bgColor || 'hsl(var(--theme-primary))' }}>
            <h2 className="text-xl md:text-2xl font-bold" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)', color: content.textColor || 'hsl(var(--theme-primary-fg))' }, content.titleStyle)}>{title}</h2>
            <p className="mt-4 text-lg" style={applyTextStyle({ color: content.textColor ? undefined : 'hsl(var(--theme-primary-fg) / 0.8)', fontFamily: 'var(--theme-font-body, inherit)' }, content.subtitleStyle)}>{subtitle}</p>
            <div className="mt-8">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors">{btnText}</a>
            </div>
          </div>
        </section>
      );
  }
}
