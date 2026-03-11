import { CtaContent } from '@/types/editor';

interface Props {
  content: CtaContent;
}

export function CtaSection({ content }: Props) {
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
          <a
            href={content.buttonLink}
            className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors"
          >
            {content.buttonText}
          </a>
        </div>
      </div>
    </section>
  );
}
