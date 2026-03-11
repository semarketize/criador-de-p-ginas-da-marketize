import { HeroContent } from '@/types/editor';

interface Props {
  content: HeroContent;
}

export function HeroSection({ content }: Props) {
  const hasImage = !!content.imageUrl;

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
