import { FaqContent } from '@/types/editor';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { InlineEditable } from '../InlineEditable';
import { CSSProperties } from 'react';
import { StaggerItem } from './StaggerItem';

interface Props {
  content: FaqContent;
  onUpdate?: (content: FaqContent) => void;
  staggerDisabled?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
}

export function FaqSection({ content, onUpdate, staggerDisabled, staggerDuration, staggerDelay }: Props) {
  const set = <K extends keyof FaqContent>(key: K, value: FaqContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const updateItem = (index: number, field: string, value: string) => {
    const items = [...content.items];
    items[index] = { ...items[index], [field]: value };
    set('items', items);
  };

  const sectionStyle: CSSProperties = {
    ...(content.bgColor ? { backgroundColor: content.bgColor } : {}),
    ...(content.textColor ? { color: content.textColor } : {}),
  };

  const titleDynamic: CSSProperties = {
    color: content.titleStyle?.color || undefined,
    fontSize: content.titleStyle?.fontSize ? `${content.titleStyle.fontSize}px` : undefined,
    textAlign: content.titleStyle?.align || undefined,
    fontWeight: content.titleStyle?.fontWeight || undefined,
  };

  const subtitleDynamic: CSSProperties = {
    color: content.subtitleStyle?.color || undefined,
    fontSize: content.subtitleStyle?.fontSize ? `${content.subtitleStyle.fontSize}px` : undefined,
    textAlign: content.subtitleStyle?.align || undefined,
    fontWeight: content.subtitleStyle?.fontWeight || undefined,
  };

  const editableTitle = onUpdate ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" className="font-display text-3xl md:text-4xl font-bold" style={titleDynamic} />
  ) : (
    <h2 className="font-display text-3xl md:text-4xl font-bold" style={titleDynamic}>{content.title}</h2>
  );

  const editableSubtitle = content.subtitle ? (
    onUpdate ? (
      <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" className="mt-4 text-lg opacity-70" style={subtitleDynamic} multiline />
    ) : (
      <p className="mt-4 text-lg opacity-70" style={subtitleDynamic}>{content.subtitle}</p>
    )
  ) : null;

  const header = (
    <div className="text-center mb-14">
      {editableTitle}
      {editableSubtitle}
    </div>
  );

  const renderQ = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.question} onChange={(v) => updateItem(i, 'question', v)} as="span" /> : <>{item.question}</>;

  const renderA = (item: typeof content.items[0], i: number) =>
    onUpdate ? <InlineEditable value={item.answer} onChange={(v) => updateItem(i, 'answer', v)} as="p" multiline /> : <>{item.answer}</>;

  switch (content.variant) {
    case 'two-column':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  <h3 className="font-semibold">{renderQ(item, i)}</h3>
                  <p className="mt-2 text-sm opacity-70">{renderA(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cards':
      return (
        <section className="py-20 px-6" style={{ backgroundColor: content.bgColor || 'hsl(var(--muted) / 0.3)', ...(content.textColor ? { color: content.textColor } : {}) }}>
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay} className="bg-card rounded-xl p-6 border border-border/50 shadow-sm card-hover">
                  <h3 className="font-semibold">{renderQ(item, i)}</h3>
                  <p className="mt-3 text-sm opacity-70">{renderA(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl">
            {header}
            <div className="space-y-8">
              {content.items.map((item, i) => (
                <StaggerItem key={i} index={i} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  <h3 className="text-lg font-semibold">{renderQ(item, i)}</h3>
                  <p className="mt-2 opacity-70">{renderA(item, i)}</p>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'accordion':
    default:
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-3xl">
            {header}
            <Accordion type="single" collapsible className="w-full">
              {content.items.map((item, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-left">{renderQ(item, i)}</AccordionTrigger>
                  <AccordionContent><p>{renderA(item, i)}</p></AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      );
  }
}
