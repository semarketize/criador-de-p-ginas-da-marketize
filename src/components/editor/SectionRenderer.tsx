import { Section, SectionContent, HeroContent, FeaturesContent, CtaContent, TestimonialsContent, FaqContent, FooterContent, PricingContent, ContactContent, StatsContent, LogoBarContent } from '@/types/editor';
import { HeroSection } from './sections/HeroSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { CtaSection } from './sections/CtaSection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { FaqSection } from './sections/FaqSection';
import { FooterSection } from './sections/FooterSection';
import { PricingSection } from './sections/PricingSection';
import { ContactSection } from './sections/ContactSection';
import { StatsSection } from './sections/StatsSection';
import { LogoBarSection } from './sections/LogoBarSection';

interface Props {
  section: Section;
  onUpdateContent?: (content: SectionContent) => void;
}

export function SectionRenderer({ section, onUpdateContent }: Props) {
  if (!section.visible) return null;

  const sectionStyle: React.CSSProperties = {};
  if (section.style?.backgroundColor) sectionStyle.backgroundColor = section.style.backgroundColor;
  if (section.style?.paddingY !== undefined) {
    sectionStyle.paddingTop = `${section.style.paddingY}px`;
    sectionStyle.paddingBottom = `${section.style.paddingY}px`;
  }

  const wrapperProps = {
    style: sectionStyle,
    id: section.style?.anchorId || undefined,
    className: section.style?.customClass || undefined,
  };

  const renderSection = () => {
    switch (section.type) {
      case 'hero': return <HeroSection content={section.content as HeroContent} onUpdate={onUpdateContent as any} />;
      case 'features': return <FeaturesSection content={section.content as FeaturesContent} onUpdate={onUpdateContent as any} />;
      case 'cta': return <CtaSection content={section.content as CtaContent} onUpdate={onUpdateContent as any} />;
      case 'testimonials': return <TestimonialsSection content={section.content as TestimonialsContent} onUpdate={onUpdateContent as any} />;
      case 'faq': return <FaqSection content={section.content as FaqContent} onUpdate={onUpdateContent as any} />;
      case 'footer': return <FooterSection content={section.content as FooterContent} onUpdate={onUpdateContent as any} />;
      case 'pricing': return <PricingSection content={section.content as PricingContent} onUpdate={onUpdateContent as any} />;
      case 'contact': return <ContactSection content={section.content as ContactContent} onUpdate={onUpdateContent as any} />;
      case 'stats': return <StatsSection content={section.content as StatsContent} onUpdate={onUpdateContent as any} />;
      case 'logobar': return <LogoBarSection content={section.content as LogoBarContent} onUpdate={onUpdateContent as any} />;
      default: return null;
    }
  };

  const hasStyleOverrides = section.style?.backgroundColor || section.style?.paddingY !== undefined || section.style?.anchorId || section.style?.customClass;

  if (hasStyleOverrides) {
    return <div {...wrapperProps}>{renderSection()}</div>;
  }

  return renderSection();
}
