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
}

export function SectionRenderer({ section }: Props) {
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
      case 'hero': return <HeroSection content={section.content as HeroContent} />;
      case 'features': return <FeaturesSection content={section.content as FeaturesContent} />;
      case 'cta': return <CtaSection content={section.content as CtaContent} />;
      case 'testimonials': return <TestimonialsSection content={section.content as TestimonialsContent} />;
      case 'faq': return <FaqSection content={section.content as FaqContent} />;
      case 'footer': return <FooterSection content={section.content as FooterContent} />;
      case 'pricing': return <PricingSection content={section.content as PricingContent} />;
      case 'contact': return <ContactSection content={section.content as ContactContent} />;
      case 'stats': return <StatsSection content={section.content as StatsContent} />;
      case 'logobar': return <LogoBarSection content={section.content as LogoBarContent} />;
      default: return null;
    }
  };

  const hasStyleOverrides = section.style?.backgroundColor || section.style?.paddingY !== undefined || section.style?.anchorId || section.style?.customClass;

  if (hasStyleOverrides) {
    return <div {...wrapperProps}>{renderSection()}</div>;
  }

  return renderSection();
}
