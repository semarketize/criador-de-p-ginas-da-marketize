import { HeroContent } from '@/types/editor';
import { ImageUpload } from '@/components/editor/ImageUpload';

interface Props {
  content: HeroContent;
  isEditing?: boolean;
  onUpdate?: (content: HeroContent) => void;
}

export function HeroSection({ content, isEditing, onUpdate }: Props) {
  const handleTextChange = (field: keyof HeroContent, value: string) => {
    if (onUpdate) onUpdate({ ...content, [field]: value });
  };

  const hasImage = !!content.imageUrl;

  return (
    <section className="relative py-20 px-6 lg:py-28">
      <div className={`mx-auto max-w-6xl ${hasImage || isEditing ? 'grid grid-cols-1 md:grid-cols-2 gap-12 items-center' : ''}`}>
        <div className={hasImage || isEditing ? 'text-left' : 'text-center max-w-4xl mx-auto'}>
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
              className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
              style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
              onBlur={(e) => handleTextChange('subtitle', e.currentTarget.textContent || '')}
            >
              {content.subtitle}
            </p>
          ) : (
            <p className={`mt-6 text-lg md:text-xl text-muted-foreground ${hasImage ? '' : 'max-w-2xl mx-auto'}`} style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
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

        {/* Image area — always show in editing mode, or when image exists */}
        {isEditing ? (
          <ImageUpload
            value={content.imageUrl}
            onChange={(url) => onUpdate?.({ ...content, imageUrl: url })}
            placeholder="Imagem do Hero"
            aspectRatio="4/3"
          />
        ) : (
          hasImage && (
            <div className="rounded-xl overflow-hidden shadow-lg">
              <img src={content.imageUrl} alt="" className="w-full h-auto object-cover" style={{ aspectRatio: '4/3' }} />
            </div>
          )
        )}
      </div>
    </section>
  );
}
