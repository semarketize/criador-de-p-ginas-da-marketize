import { CtaContent } from '@/types/editor';

interface Props {
  content: CtaContent;
}

export function CtaSection({ content }: Props) {
  switch (content.variant) {
    case 'card':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-2xl text-center bg-card border border-border rounded-2xl p-12 shadow-lg">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>
              {content.title}
            </h2>
            <p className="mt-4 text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
              {content.subtitle}
            </p>
            <div className="mt-8">
              <a
                href={content.buttonLink}
                className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg transition-colors hover:opacity-90"
                style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))' }}
              >
                {content.buttonText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-16 px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>
              {content.title}
            </h2>
            <p className="mt-3 text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
              {content.subtitle}
            </p>
            <div className="mt-6">
              <a
                href={content.buttonLink}
                className="inline-flex items-center justify-center h-10 px-6 text-sm font-medium rounded-lg border border-border hover:bg-muted transition-colors text-foreground"
              >
                {content.buttonText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'gradient':
      return (
        <section className="py-20 px-6">
          <div
            className="mx-auto max-w-4xl text-center rounded-2xl p-12 md:p-16"
            style={{ background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-primary) / 0.7))` }}
          >
            <h2
              className="text-2xl md:text-3xl font-bold"
              style={{ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary-fg))' }}
            >
              {content.title}
            </h2>
            <p className="mt-4 text-lg" style={{ color: 'hsl(var(--theme-primary-fg) / 0.8)', fontFamily: 'var(--theme-font-body, inherit)' }}>
              {content.subtitle}
            </p>
            <div className="mt-8">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors">
                {content.buttonText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'floating':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-3xl text-center bg-card rounded-3xl p-10 md:p-14 shadow-2xl border border-border/50 -mt-4">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>
              {content.title}
            </h2>
            <p className="mt-4 text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
              {content.subtitle}
            </p>
            <div className="mt-8">
              <a
                href={content.buttonLink}
                className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-full transition-colors hover:opacity-90"
                style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))' }}
              >
                {content.buttonText}
              </a>
            </div>
          </div>
        </section>
      );

    case 'split-image':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-0 rounded-2xl overflow-hidden border border-border">
            <div
              className="p-10 md:p-14 flex flex-col justify-center"
              style={{ background: 'hsl(var(--theme-primary))' }}
            >
              <h2 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary-fg))' }}>
                {content.title}
              </h2>
              <p className="mt-4 text-base" style={{ color: 'hsl(var(--theme-primary-fg) / 0.8)', fontFamily: 'var(--theme-font-body, inherit)' }}>
                {content.subtitle}
              </p>
              <div className="mt-8">
                <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors">
                  {content.buttonText}
                </a>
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
        <section className="py-20 px-6">
          <div
            className="mx-auto max-w-3xl text-center rounded-2xl p-12 md:p-16"
            style={{ background: 'hsl(var(--theme-primary))' }}
          >
            <h2
              className="text-2xl md:text-3xl font-bold"
              style={{ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary-fg))' }}
            >
              {content.title}
            </h2>
            <p className="mt-4 text-lg" style={{ color: 'hsl(var(--theme-primary-fg) / 0.8)', fontFamily: 'var(--theme-font-body, inherit)' }}>
              {content.subtitle}
            </p>
            <div className="mt-8">
              <a href={content.buttonLink} className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors">
                {content.buttonText}
              </a>
            </div>
          </div>
        </section>
      );
  }
}
