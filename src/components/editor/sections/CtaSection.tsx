import { CtaContent } from '@/types/editor';

interface Props {
  content: CtaContent;
  isEditing?: boolean;
  onUpdate?: (content: CtaContent) => void;
}

export function CtaSection({ content, isEditing, onUpdate }: Props) {
  const handleTextChange = (field: keyof CtaContent, value: string) => {
    if (onUpdate) onUpdate({ ...content, [field]: value });
  };

  return (
    <section className="py-20 px-6">
      <div className="mx-auto max-w-3xl text-center bg-primary rounded-2xl p-12 md:p-16">
        {isEditing ? (
          <h2
            contentEditable
            suppressContentEditableWarning
            className="font-display text-2xl md:text-3xl font-bold text-primary-foreground outline-none"
            onBlur={(e) => handleTextChange('title', e.currentTarget.textContent || '')}
          >
            {content.title}
          </h2>
        ) : (
          <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground">
            {content.title}
          </h2>
        )}

        {isEditing ? (
          <p
            contentEditable
            suppressContentEditableWarning
            className="mt-4 text-primary-foreground/80 text-lg outline-none"
            onBlur={(e) => handleTextChange('subtitle', e.currentTarget.textContent || '')}
          >
            {content.subtitle}
          </p>
        ) : (
          <p className="mt-4 text-primary-foreground/80 text-lg">{content.subtitle}</p>
        )}

        <div className="mt-8">
          {isEditing ? (
            <button
              contentEditable
              suppressContentEditableWarning
              className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors"
              onBlur={(e) => handleTextChange('buttonText', e.currentTarget.textContent || '')}
            >
              {content.buttonText}
            </button>
          ) : (
            <a
              href={content.buttonLink}
              className="inline-flex items-center justify-center h-12 px-8 font-medium rounded-lg bg-background text-foreground hover:bg-background/90 transition-colors"
            >
              {content.buttonText}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
