import { TestimonialsContent } from '@/types/editor';
import { Quote } from 'lucide-react';
import { ImageUpload } from '@/components/editor/ImageUpload';

interface Props {
  content: TestimonialsContent;
  isEditing?: boolean;
  onUpdate?: (content: TestimonialsContent) => void;
}

export function TestimonialsSection({ content, isEditing, onUpdate }: Props) {
  const updateItem = (index: number, field: string, value: string) => {
    if (!onUpdate) return;
    const items = [...content.items];
    items[index] = { ...items[index], [field]: value };
    onUpdate({ ...content, items });
  };

  return (
    <section className="py-20 px-6 bg-muted/30">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          {isEditing ? (
            <h2
              contentEditable
              suppressContentEditableWarning
              className="text-3xl md:text-4xl font-bold text-foreground outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
              style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
              onBlur={(e) => onUpdate?.({ ...content, title: e.currentTarget.textContent || '' })}
            >
              {content.title}
            </h2>
          ) : (
            <h2 className="text-3xl md:text-4xl font-bold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{content.title}</h2>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {content.items.map((item, i) => (
            <div key={i} className="bg-card rounded-xl p-6 shadow-[var(--pf-shadow-sm)] border border-border/50">
              <Quote className="h-5 w-5 mb-3" style={{ color: 'hsl(var(--theme-primary) / 0.4)' }} />
              {isEditing ? (
                <p
                  contentEditable
                  suppressContentEditableWarning
                  className="text-foreground italic outline-none focus:ring-2 focus:ring-primary/20 rounded px-1"
                  style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
                  onBlur={(e) => updateItem(i, 'quote', e.currentTarget.textContent || '')}
                >
                  {item.quote}
                </p>
              ) : (
                <p className="text-foreground italic" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>"{item.quote}"</p>
              )}
              <div className="mt-4 flex items-center gap-3">
                {/* Avatar: upload or initial */}
                {isEditing ? (
                  <ImageUpload
                    value={item.avatarUrl}
                    onChange={(url) => updateItem(i, 'avatarUrl', url)}
                    className="w-10 h-10 shrink-0 !border-none"
                    aspectRatio="1/1"
                    placeholder=""
                  />
                ) : item.avatarUrl ? (
                  <img src={item.avatarUrl} alt={item.author} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium shrink-0"
                    style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                  >
                    {item.author.charAt(0)}
                  </div>
                )}
                <div>
                  {isEditing ? (
                    <>
                      <p
                        contentEditable
                        suppressContentEditableWarning
                        className="text-sm font-medium text-foreground outline-none"
                        onBlur={(e) => updateItem(i, 'author', e.currentTarget.textContent || '')}
                      >
                        {item.author}
                      </p>
                      <p
                        contentEditable
                        suppressContentEditableWarning
                        className="text-xs text-muted-foreground outline-none"
                        onBlur={(e) => updateItem(i, 'role', e.currentTarget.textContent || '')}
                      >
                        {item.role}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-foreground">{item.author}</p>
                      <p className="text-xs text-muted-foreground">{item.role}</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
