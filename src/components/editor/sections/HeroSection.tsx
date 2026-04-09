import { HeroContent, TextStyle } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';

interface Props {
  content: HeroContent;
  onUpdate?: (content: HeroContent) => void;
}

function applyTextStyle(base: React.CSSProperties, style?: TextStyle): React.CSSProperties {
  if (!style) return base;
  return {
    ...base,
    ...(style.color ? { color: style.color } : {}),
    ...(style.fontSize ? { fontSize: `${style.fontSize}px` } : {}),
    ...(style.align ? { textAlign: style.align } : {}),
    ...(style.fontWeight ? { fontWeight: style.fontWeight } : {}),
  };
}

export function HeroSection({ content, onUpdate }: Props) {
  const hasImage = !!content.imageUrl;
  const set = <K extends keyof HeroContent>(key: K, value: HeroContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const title = onUpdate ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h1" />
  ) : (
    <>{content.title}</>
  );

  const subtitle = onUpdate ? (
    <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" multiline />
  ) : (
    <>{content.subtitle}</>
  );

  const ctaText = onUpdate ? (
    <InlineEditable value={content.ctaText} onChange={(v) => set('ctaText', v)} as="span" />
  ) : (
    <>{content.ctaText}</>
  );

  const titleStyle = content.titleStyle;
  const subtitleStyle = content.subtitleStyle;
  const ctaBtnStyle: React.CSSProperties = {
    background: content.ctaStyle?.bgColor || 'hsl(var(--theme-primary))',
    color: content.ctaStyle?.textColor || 'hsl(var(--theme-primary-fg))',
    borderRadius: content.ctaStyle?.borderRadius ?? 8,
    ...(content.ctaStyle?.fontSize ? { fontSize: `${content.ctaStyle.fontSize}px` } : {}),
  };

  switch (content.variant) {
    case 'gradient':
      return (
        <section className="relative py-20 px-6 lg:py-28 overflow-hidden">
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-primary) / 0.6), hsl(var(--theme-accent, var(--theme-primary)) / 0.3))` }} />
          <div className="relative mx-auto max-w-4xl text-center">
            {content.logoUrl && (
              <img src={content.logoUrl} alt="" className="mx-auto mb-6" style={{ height: content.logoSize || 48, width: 'auto' }} />
            )}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary-fg))' }, titleStyle)}>
              {title}
            </h1>
            <p className="mt-5 text-base md:text-lg max-w-2xl mx-auto" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)', color: 'hsl(var(--theme-primary-fg) / 0.85)' }, subtitleStyle)}>
              {subtitle}
            </p>
            <div className="mt-8" style={subtitleStyle?.align ? { textAlign: subtitleStyle.align } : undefined}>
              <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={ctaBtnStyle}>
                {ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'full-image':
      return (
        <section className="relative min-h-[440px] flex items-center justify-center px-6 py-20 overflow-hidden">
          {hasImage && <img src={content.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative mx-auto max-w-4xl text-center">
            {content.logoUrl && (
              <img src={content.logoUrl} alt="" className="mx-auto mb-6" style={{ height: content.logoSize || 48, width: 'auto' }} />
            )}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-white" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
              {title}
            </h1>
            <p className="mt-5 text-base md:text-lg max-w-2xl mx-auto text-white/80" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
              {subtitle}
            </p>
            <div className="mt-8">
              <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={ctaBtnStyle}>
                {ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'video-bg':
      return (
        <section className="relative min-h-[440px] flex items-center justify-center px-6 py-20 overflow-hidden bg-foreground">
          <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70" />
          <div className="relative mx-auto max-w-4xl text-center">
            {content.logoUrl && (
              <img src={content.logoUrl} alt="" className="mx-auto mb-6" style={{ height: content.logoSize || 48, width: 'auto' }} />
            )}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-background" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
              {title}
            </h1>
            <p className="mt-5 text-base md:text-lg max-w-2xl mx-auto text-background/70" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
              {subtitle}
            </p>
            <div className="mt-8">
              <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={ctaBtnStyle}>
                {ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-14 px-6">
          <div className="mx-auto max-w-3xl text-center">
            {content.logoUrl && (
              <img src={content.logoUrl} alt="" className="mx-auto mb-5" style={{ height: content.logoSize || 40, width: 'auto' }} />
            )}
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
              {title}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground md:text-base" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
              {subtitle}
            </p>
            <div className="mt-6">
              <a href={content.ctaLink} className="inline-flex items-center justify-center h-9 px-5 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={ctaBtnStyle}>
                {ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'hero-video':
      return (
        <section className="relative py-16 px-6 lg:py-24">
          <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              {content.logoUrl && (
                <img src={content.logoUrl} alt="" className="mb-5" style={{ height: content.logoSize || 40, width: 'auto' }} />
              )}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
                {title}
              </h1>
              <p className="mt-5 text-base md:text-lg text-muted-foreground" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
                {subtitle}
              </p>
              <div className="mt-8">
                <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium transition-colors hover:opacity-90" style={{ ...ctaBtnStyle, fontFamily: 'var(--theme-font-body, inherit)' }}>
                  {ctaText}
                </a>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg aspect-video bg-muted">
              {content.videoUrl ? (
                <iframe
                  src={content.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Video"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
                  <span>Adicione um URL de vídeo</span>
                </div>
              )}
            </div>
          </div>
        </section>
      );

    case 'hero-stats': {
      const stats = content.heroStats || [
        { value: '500+', label: 'Clientes' },
        { value: '98%', label: 'Satisfação' },
        { value: '10+', label: 'Anos' },
      ];
      return (
        <section className="relative py-20 px-6 lg:py-28">
          <div className="mx-auto max-w-4xl text-center">
            {content.logoUrl && (
              <img src={content.logoUrl} alt="" className="mx-auto mb-6" style={{ height: content.logoSize || 48, width: 'auto' }} />
            )}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
              {title}
            </h1>
            <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
              {subtitle}
            </p>
            <div className="mt-8">
              <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={ctaBtnStyle}>
                {ctaText}
              </a>
            </div>
            <div className="mt-14 grid grid-cols-3 gap-6 border-t border-border pt-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold" style={{ color: 'hsl(var(--theme-primary))', fontFamily: 'var(--theme-font-display, inherit)' }}>
                    {onUpdate ? (
                      <InlineEditable value={stat.value} onChange={(v) => {
                        const newStats = [...stats];
                        newStats[i] = { ...newStats[i], value: v };
                        set('heroStats', newStats);
                      }} as="span" />
                    ) : stat.value}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
                    {onUpdate ? (
                      <InlineEditable value={stat.label} onChange={(v) => {
                        const newStats = [...stats];
                        newStats[i] = { ...newStats[i], label: v };
                        set('heroStats', newStats);
                      }} as="span" />
                    ) : stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'split':
    default: {
      const imgMode = content.imageMode || 'cover';
      const imgPos = content.imagePosition || 'right';
      const isImgLeft = imgPos === 'left';
      const isImgBelow = imgPos === 'below';
      const isImgBg = imgPos === 'background';

      if (isImgBg && hasImage) {
        return (
          <section className="relative min-h-[440px] flex items-center justify-center px-6 py-20 overflow-hidden">
            <img src={content.imageUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50" />
            <div className="relative mx-auto max-w-4xl text-center">
              {content.logoUrl && (
                <img src={content.logoUrl} alt="" className="mx-auto mb-5" style={{ height: content.logoSize || 40, width: 'auto', objectFit: 'contain' }} />
              )}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-white" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
                {title}
              </h1>
              <p className="mt-5 text-base md:text-lg max-w-2xl mx-auto text-white/80" style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
                {subtitle}
              </p>
              <div className="mt-8">
                <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={ctaBtnStyle}>
                  {ctaText}
                </a>
              </div>
            </div>
          </section>
        );
      }

      const textBlock = (
        <div className={hasImage && !isImgBelow ? 'text-left' : 'text-center max-w-4xl mx-auto'}>
          {content.logoUrl && (
            <img src={content.logoUrl} alt="" className={`mb-5 ${hasImage && !isImgBelow ? '' : 'mx-auto'}`} style={{ height: content.logoSize || 40, width: 'auto', objectFit: 'contain' }} />
          )}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight" style={applyTextStyle({ fontFamily: 'var(--theme-font-display, inherit)' }, titleStyle)}>
            {title}
          </h1>
          <p className={`mt-5 text-base md:text-lg text-muted-foreground ${hasImage && !isImgBelow ? '' : 'max-w-2xl mx-auto'}`} style={applyTextStyle({ fontFamily: 'var(--theme-font-body, inherit)' }, subtitleStyle)}>
            {subtitle}
          </p>
          <div className="mt-8">
            <a href={content.ctaLink} className="inline-flex items-center justify-center h-11 px-7 text-sm font-medium transition-colors hover:opacity-90" style={{ ...ctaBtnStyle, fontFamily: 'var(--theme-font-body, inherit)' }}>
              {ctaText}
            </a>
          </div>
        </div>
      );

      const imageBlock = hasImage ? (
        <div className={`overflow-hidden ${isImgBelow ? 'mt-10 mx-auto max-w-2xl' : ''}`} style={{ borderRadius: imgMode === 'contain' ? 0 : '0.75rem' }}>
          <img src={content.imageUrl} alt="" className={`w-full h-auto ${imgMode === 'contain' ? 'object-contain' : 'object-cover'}`} style={imgMode === 'cover' ? { aspectRatio: '4/3' } : undefined} />
        </div>
      ) : null;

      if (isImgBelow) {
        return (
          <section className="relative py-16 px-6 lg:py-24">
            <div className="mx-auto max-w-6xl">
              {textBlock}
              {imageBlock}
            </div>
          </section>
        );
      }

      return (
        <section className="relative py-16 px-6 lg:py-24">
          <div className={`mx-auto max-w-6xl ${hasImage ? 'grid grid-cols-1 md:grid-cols-2 gap-10 items-center' : ''}`}>
            {hasImage && isImgLeft ? (
              <>
                {imageBlock}
                {textBlock}
              </>
            ) : (
              <>
                {textBlock}
                {imageBlock}
              </>
            )}
          </div>
        </section>
      );
    }
  }
}
