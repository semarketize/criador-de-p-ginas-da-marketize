import { FeaturesContent } from '@/types/editor';
import { Zap, Shield, TrendingUp, Star, Heart, Globe } from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  Zap, Shield, TrendingUp, Star, Heart, Globe,
};

interface Props {
  content: FeaturesContent;
  isEditing?: boolean;
  onUpdate?: (content: FeaturesContent) => void;
}

export function FeaturesSection({ content, isEditing, onUpdate }: Props) {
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
          {isEditing ? (
            <p
              contentEditable
              suppressContentEditableWarning
              className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
              style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
              onBlur={(e) => onUpdate?.({ ...content, subtitle: e.currentTarget.textContent || '' })}
            >
              {content.subtitle}
            </p>
          ) : (
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{content.subtitle}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {content.items.map((item, i) => {
            const Icon = ICON_MAP[item.icon] || Zap;
            return (
              <div key={i} className="text-center">
                <div
                  className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4"
                  style={{ background: 'hsl(var(--theme-primary) / 0.1)', color: 'hsl(var(--theme-primary))' }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                {isEditing ? (
                  <>
                    <h3
                      contentEditable
                      suppressContentEditableWarning
                      className="text-lg font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/20 rounded px-1"
                      style={{ fontFamily: 'var(--theme-font-display, inherit)' }}
                      onBlur={(e) => updateItem(i, 'title', e.currentTarget.textContent || '')}
                    >
                      {item.title}
                    </h3>
                    <p
                      contentEditable
                      suppressContentEditableWarning
                      className="mt-2 text-sm text-muted-foreground outline-none focus:ring-2 focus:ring-primary/20 rounded px-1"
                      style={{ fontFamily: 'var(--theme-font-body, inherit)' }}
                      onBlur={(e) => updateItem(i, 'description', e.currentTarget.textContent || '')}
                    >
                      {item.description}
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold text-foreground" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{item.description}</p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
