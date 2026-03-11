import { Section, SectionContent, HeroContent, FeaturesContent, CtaContent, TestimonialsContent, FaqContent, FooterContent } from '@/types/editor';
import { HeroSection } from './sections/HeroSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { CtaSection } from './sections/CtaSection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { FaqSection } from './sections/FaqSection';
import { FooterSection } from './sections/FooterSection';

interface Props {
  section: Section;
  isEditing?: boolean;
  onUpdate?: (content: SectionContent) => void;
}

export function SectionRenderer({ section, isEditing, onUpdate }: Props) {
  if (!section.visible) return null;

  switch (section.type) {
    case 'hero':
      return <HeroSection content={section.content as HeroContent} isEditing={isEditing} onUpdate={onUpdate as any} />;
    case 'features':
      return <FeaturesSection content={section.content as FeaturesContent} isEditing={isEditing} onUpdate={onUpdate as any} />;
    case 'cta':
      return <CtaSection content={section.content as CtaContent} isEditing={isEditing} onUpdate={onUpdate as any} />;
    case 'testimonials':
      return <TestimonialsSection content={section.content as TestimonialsContent} isEditing={isEditing} onUpdate={onUpdate as any} />;
    case 'faq':
      return <FaqSection content={section.content as FaqContent} isEditing={isEditing} onUpdate={onUpdate as any} />;
    case 'footer':
      return <FooterSection content={section.content as FooterContent} isEditing={isEditing} onUpdate={onUpdate as any} />;
    default:
      return null;
  }
}
