import { FaqContent } from '@/types/editor';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface Props {
  content: FaqContent;
}

export function FaqSection({ content }: Props) {
  const header = (
    <div className="text-center mb-14">
      <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">{content.title}</h2>
      {content.subtitle && (
        <p className="mt-4 text-lg text-muted-foreground">{content.subtitle}</p>
      )}
    </div>
  );

  switch (content.variant) {
    case 'two-column':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.items.map((item, i) => (
                <div key={i}>
                  <h3 className="font-semibold text-foreground">{item.question}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cards':
      return (
        <section className="py-20 px-6 bg-muted/30">
          <div className="mx-auto max-w-5xl">
            {header}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {content.items.map((item, i) => (
                <div key={i} className="bg-card rounded-xl p-6 border border-border/50 shadow-sm">
                  <h3 className="font-semibold text-foreground">{item.question}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-3xl">
            {header}
            <div className="space-y-8">
              {content.items.map((item, i) => (
                <div key={i}>
                  <h3 className="text-lg font-semibold text-foreground">{item.question}</h3>
                  <p className="mt-2 text-muted-foreground">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'accordion':
    default:
      return (
        <section className="py-20 px-6">
          <div className="mx-auto max-w-3xl">
            {header}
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
}
