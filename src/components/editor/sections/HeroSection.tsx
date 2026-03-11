import { HeroContent } from '@/types/editor';

interface Props {
  content: HeroContent;
  isEditing?: boolean;
  onUpdate?: (content: HeroContent) => void;
}

export function HeroSection({ content, isEditing, onUpdate }: Props) {
  const handleTextChange = (field: keyof HeroContent, value: string) => {
    if (onUpdate) onUpdate({ ...content, [field]: value });
  };

  return (
    <section className="relative py-20 px-6 lg:py-28">
      <div className="mx-auto max-w-4xl text-center">
        {isEditing ? (
          <h1
            contentEditable
            suppressContentEditableWarning
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
            style={{ fontFamily: 'var(--theme-font-display, inherit)', color: 'hsl(var(--theme-primary, var(--foreground)))' }}
            onBlur={(e) => handleTextChange('title', e.currentTarget.textContent || '')}
          >
            {content.title}
          </h1>
        ) : (
          <h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
            style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
          >
            {content.title}
          </h1>
        )}

        {isEditing ? (
          <p
            contentEditable
            suppressContentEditableWarning
            className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
            style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
            onBlur={(e) => handleTextChange('subtitle', e.currentTarget.textContent || '')}
          >
            {content.subtitle}
          </p>
        ) : (
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
            {content.subtitle}
          </p>
        )}

        <div className="mt-10">
          {isEditing ? (
            <button
              className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg transition-colors"
              style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))', fontFamily: 'var(--theme-font-body, inherit)' }}
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => handleTextChange('ctaText', e.currentTarget.textContent || '')}
            >
              {content.ctaText}
            </button>
          ) : (
            <a
              href={content.ctaLink}
              className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg transition-colors hover:opacity-90"
              style={{ background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))', fontFamily: 'var(--theme-font-body, inherit)' }}
            >
              {content.ctaText}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
