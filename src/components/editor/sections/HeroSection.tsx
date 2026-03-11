import { HeroContent } from '@/types/editor';

interface Props {
  content: HeroContent;
}

export function HeroSection({ content }: Props) {
  const hasImage = !!content.imageUrl;

  switch (content.variant) {
    case 'gradient':
      return (
        <section className="relative py-24 px-6 lg:py-32 overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-primary) / 0.6), hsl(var(--theme-accent, var(--theme-primary)) / 0.3))`,
            }}
          />
          <div className="relative mx-auto max-w-4xl text-center">
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
              style={{ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary-fg))' }}
            >
              {content.title}
            </h1>
            <p
              className="mt-6 text-lg md:text-xl max-w-2xl mx-auto"
              style={{ fontFamily: 'var(--theme-font-body, inherit)', color: 'hsl(var(--theme-primary-fg) / 0.85)' }}
            >
              {content.subtitle}
            </p>
            <div className="mt-10">
              <a
                href={content.ctaLink}
                className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg transition-colors bg-background text-foreground hover:bg-background/90"
              >
                {content.ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'full-image':
      return (
        <section className="relative min-h-[500px] flex items-center justify-center px-6 py-24 overflow-hidden">
          {hasImage && (
            <img
              src={content.imageUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative mx-auto max-w-4xl text-center">
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-white"
              style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
            >
              {content.title}
            </h1>
            <p
              className="mt-6 text-lg md:text-xl max-w-2xl mx-auto text-white/80"
              style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
            >
              {content.subtitle}
            </p>
            <div className="mt-10">
              <a
                href={content.ctaLink}
                className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg transition-colors"
                style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))' }}
              >
                {content.ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'video-bg':
      return (
        <section className="relative min-h-[500px] flex items-center justify-center px-6 py-24 overflow-hidden bg-foreground">
          <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/90 to-foreground/70" />
          <div className="relative mx-auto max-w-4xl text-center">
            <h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-background"
              style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
            >
              {content.title}
            </h1>
            <p
              className="mt-6 text-lg md:text-xl max-w-2xl mx-auto text-background/70"
              style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
            >
              {content.subtitle}
            </p>
            <div className="mt-10">
              <a
                href={content.ctaLink}
                className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg transition-colors"
                style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))' }}
              >
                {content.ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-16 px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h1
              className="text-3xl md:text-4xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
            >
              {content.title}
            </h1>
            <p className="mt-4 text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
              {content.subtitle}
            </p>
            <div className="mt-8">
              <a
                href={content.ctaLink}
                className="inline-flex items-center justify-center h-10 px-6 text-sm font-medium rounded-lg transition-colors hover:opacity-90"
                style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))' }}
              >
                {content.ctaText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'split':
    default:
      return (
        <section className="relative py-20 px-6 lg:py-28">
          <div className={`mx-auto max-w-6xl ${hasImage ? 'grid grid-cols-1 md:grid-cols-2 gap-12 items-center' : ''}`}>
            <div className={hasImage ? 'text-left' : 'text-center max-w-4xl mx-auto'}>
              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
                style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
              >
                {content.title}
              </h1>
              <p className={`mt-6 text-lg md:text-xl text-muted-foreground ${hasImage ? '' : 'max-w-2xl mx-auto'}`} style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
                {content.subtitle}
              </p>
              <div className="mt-10">
                <a
                  href={content.ctaLink}
                  className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg transition-colors hover:opacity-90"
                  style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))', fontFamily: 'var(--theme-font-body, inherit)' }}
                >
                  {content.ctaText}
                </a>
              </div>
            </div>
            {hasImage && (
              <div className="rounded-xl overflow-hidden shadow-lg">
                <img src={content.imageUrl} alt="" className="w-full h-auto object-cover" style={{ aspectRatio: '4/3' }} />
              </div>
            )}
          </div>
        </section>
      );
  }
}
