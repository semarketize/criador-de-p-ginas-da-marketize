import { FaqContent } from '@/types/editor';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface Props {
  content: FaqContent;
  isEditing?: boolean;
  onUpdate?: (content: FaqContent) => void;
}

export function FaqSection({ content, isEditing, onUpdate }: Props) {
  const updateItem = (index: number, field: string, value: string) => {
    if (!onUpdate) return;
    const items = [...content.items];
    items[index] = { ...items[index], [field]: value };
    onUpdate({ ...content, items });
  };

  return (
    <section className="py-20 px-6">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-14">
          {isEditing ? (
            <h2
              contentEditable
              suppressContentEditableWarning
              className="font-display text-3xl md:text-4xl font-bold text-foreground outline-none focus:ring-2 focus:ring-primary/20 rounded-lg px-2"
              onBlur={(e) => onUpdate?.({ ...content, title: e.currentTarget.textContent || '' })}
            >
              {content.title}
            </h2>
          ) : (
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">{content.title}</h2>
          )}
        </div>

        <Accordion type="single" collapsible className="w-full">
          {content.items.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">
                {isEditing ? (
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    className="outline-none"
                    onClick={(e) => e.stopPropagation()}
                    onBlur={(e) => updateItem(i, 'question', e.currentTarget.textContent || '')}
                  >
                    {item.question}
                  </span>
                ) : (
                  item.question
                )}
              </AccordionTrigger>
              <AccordionContent>
                {isEditing ? (
                  <p
                    contentEditable
                    suppressContentEditableWarning
                    className="outline-none focus:ring-2 focus:ring-primary/20 rounded px-1"
                    onBlur={(e) => updateItem(i, 'answer', e.currentTarget.textContent || '')}
                  >
                    {item.answer}
                  </p>
                ) : (
                  <p>{item.answer}</p>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
