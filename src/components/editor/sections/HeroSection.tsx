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
            className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
            onBlur={(e) => handleTextChange('title', e.currentTarget.textContent || '')}
          >
            {content.title}
          </h1>
        ) : (
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight">
            {content.title}
          </h1>
        )}

        {isEditing ? (
          <p
            contentEditable
            suppressContentEditableWarning
            className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
            onBlur={(e) => handleTextChange('subtitle', e.currentTarget.textContent || '')}
          >
            {content.subtitle}
          </p>
        ) : (
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            {content.subtitle}
          </p>
        )}

        <div className="mt-10">
          {isEditing ? (
            <button
              className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => handleTextChange('ctaText', e.currentTarget.textContent || '')}
            >
              {content.ctaText}
            </button>
          ) : (
            <a
              href={content.ctaLink}
              className="inline-flex items-center justify-center h-12 px-8 text-base font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {content.ctaText}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
