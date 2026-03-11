import { FaqContent } from '@/types/editor';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface Props {
  content: FaqContent;
}

export function FaqSection({ content }: Props) {
  return (
    <section className="py-20 px-6">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">{content.title}</h2>
          {content.subtitle && (
            <p className="mt-4 text-lg text-muted-foreground">{content.subtitle}</p>
          )}
        </div>

        <Accordion type="single" collapsible className="w-full">
          {content.items.map((item, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
              <AccordionContent><p>{item.answer}</p></AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
