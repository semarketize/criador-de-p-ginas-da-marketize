import { Section, SectionContent, SectionStyle, SECTION_LABELS } from '@/types/editor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X } from 'lucide-react';
import { HeroProperties } from './properties/HeroProperties';
import { FeaturesProperties } from './properties/FeaturesProperties';
import { CtaProperties } from './properties/CtaProperties';
import { TestimonialsProperties } from './properties/TestimonialsProperties';
import { FaqProperties } from './properties/FaqProperties';
import { FooterProperties } from './properties/FooterProperties';
import { PricingProperties } from './properties/PricingProperties';
import { ContactProperties } from './properties/ContactProperties';
import { StatsProperties } from './properties/StatsProperties';
import { LogoBarProperties } from './properties/LogoBarProperties';
import { StyleProperties } from './properties/StyleProperties';
import { AdvancedProperties } from './properties/AdvancedProperties';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Props {
  section: Section;
  onUpdateContent: (content: SectionContent) => void;
  onUpdateStyle: (style: SectionStyle) => void;
  onClose: () => void;
}

export function PropertiesPanel({ section, onUpdateContent, onUpdateStyle, onClose }: Props) {
  const renderContentPanel = () => {
    const props = { content: section.content as any, onUpdate: onUpdateContent };
    switch (section.type) {
      case 'hero': return <HeroProperties {...props} />;
      case 'features': return <FeaturesProperties {...props} />;
      case 'cta': return <CtaProperties {...props} />;
      case 'testimonials': return <TestimonialsProperties {...props} />;
      case 'faq': return <FaqProperties {...props} />;
      case 'footer': return <FooterProperties {...props} />;
      case 'pricing': return <PricingProperties {...props} />;
      case 'contact': return <ContactProperties {...props} />;
      case 'stats': return <StatsProperties {...props} />;
      case 'logobar': return <LogoBarProperties {...props} />;
      default: return null;
    }
  };

  return (
    <div className="w-[320px] border-l border-border bg-card flex flex-col shrink-0 h-full">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">{SECTION_LABELS[section.type]}</span>
        <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <Tabs defaultValue="content" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="mx-3 mt-2 shrink-0">
          <TabsTrigger value="content" className="flex-1 text-xs">Conteúdo</TabsTrigger>
          <TabsTrigger value="style" className="flex-1 text-xs">Estilo</TabsTrigger>
          <TabsTrigger value="advanced" className="flex-1 text-xs">Avançado</TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="content" className="p-3 space-y-4 mt-0">
            {renderContentPanel()}
          </TabsContent>
          <TabsContent value="style" className="p-3 space-y-4 mt-0">
            <StyleProperties style={section.style || {}} onUpdate={onUpdateStyle} />
          </TabsContent>
          <TabsContent value="advanced" className="p-3 space-y-4 mt-0">
            <AdvancedProperties style={section.style || {}} onUpdate={onUpdateStyle} />
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
