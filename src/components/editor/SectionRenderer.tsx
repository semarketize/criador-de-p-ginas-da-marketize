import { Section, SectionContent, SectionStyle, NavbarContent, HeroContent, FeaturesContent, CtaContent, TestimonialsContent, FaqContent, FooterContent, PricingContent, ContactContent, StatsContent, LogoBarContent, BlankContent, PageElement } from '@/types/editor';
import { NavbarSection } from './sections/NavbarSection';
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
import { BlankSection } from './sections/BlankSection';
import { motion } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { RenderElement } from './sections/BlankSection';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

interface Props {
  section: Section;
  onUpdateContent?: (content: SectionContent) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
}

const SHADOW_MAP: Record<string, string> = {
  none: 'none',
  sm: '0 1px 3px rgba(0,0,0,0.1)',
  md: '0 4px 12px rgba(0,0,0,0.1)',
  lg: '0 10px 30px rgba(0,0,0,0.12)',
  xl: '0 20px 50px rgba(0,0,0,0.15)',
};

const ANIMATION_VARIANTS: Record<string, any> = {
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
  'slide-up': { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } },
  'slide-left': { hidden: { opacity: 0, x: -40 }, visible: { opacity: 1, x: 0 } },
  bounce: { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', bounce: 0.5 } } },
  zoom: { hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1 } },
  shake: { hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 500 } } },
  'blur-in': { hidden: { opacity: 0, filter: 'blur(12px)' }, visible: { opacity: 1, filter: 'blur(0px)' } },
  flip: { hidden: { opacity: 0, rotateX: 90 }, visible: { opacity: 1, rotateX: 0, transition: { duration: 0.6 } } },
  'rotate-in': { hidden: { opacity: 0, rotate: -15, scale: 0.9 }, visible: { opacity: 1, rotate: 0, scale: 1 } },
  parallax: { hidden: { opacity: 0, y: 60 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } } },
};

function SortableExtraElement({ element, isEditing, isSelected, onSelect }: {
  element: PageElement;
  isEditing: boolean;
  isSelected: boolean;
  onSelect?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: element.id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="group/extra"
      data-extra-element="true"
      onClick={(e) => { e.stopPropagation(); onSelect?.(); }}
    >
      <div
        className="absolute -left-6 top-1/2 -translate-y-1/2 opacity-0 group-hover/extra:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10"
        {...listeners}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <RenderElement element={element} isEditing={isEditing} isSelected={isSelected} onSelect={onSelect} />
    </div>
  );
}

export function SectionRenderer({ section, onUpdateContent, selectedElementId, onSelectElement }: Props) {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setIsInView(true); }, { threshold: 0.1 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  if (!section.visible) return null;

  const s = section.style || {};
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const sectionStyle: React.CSSProperties = {};
  if (s.backgroundColor) sectionStyle.backgroundColor = s.backgroundColor;

  const effectivePaddingY = isMobile && s.mobilePaddingY !== undefined ? s.mobilePaddingY : s.paddingY;
  if (effectivePaddingY !== undefined) {
    sectionStyle.paddingTop = `${effectivePaddingY}px`;
    sectionStyle.paddingBottom = `${effectivePaddingY}px`;
  }
  if (s.opacity !== undefined && s.opacity < 100) sectionStyle.opacity = s.opacity / 100;
  if (s.shadow && s.shadow !== 'none') sectionStyle.boxShadow = SHADOW_MAP[s.shadow];
  if (s.borderRadius) sectionStyle.borderRadius = `${s.borderRadius}px`;
  if (s.backgroundImage) {
    sectionStyle.backgroundImage = `url(${s.backgroundImage})`;
    sectionStyle.backgroundSize = 'cover';
    sectionStyle.backgroundPosition = 'center';
    sectionStyle.position = 'relative';
  }

  const mobileFontScale = isMobile && s.mobileFontScale && s.mobileFontScale !== 100 ? s.mobileFontScale / 100 : undefined;
  if (mobileFontScale) {
    sectionStyle.fontSize = `${mobileFontScale}em`;
  }

  const staggerOff = !!s.staggerDisabled;
  const staggerDuration = s.staggerDuration;
  const staggerDelay = s.staggerDelay;

  const renderSection = () => {
    switch (section.type) {
      case 'navbar': return <NavbarSection content={section.content as NavbarContent} onUpdate={onUpdateContent as any} />;
      case 'hero': return <HeroSection content={section.content as HeroContent} onUpdate={onUpdateContent as any} />;
      case 'features': return <FeaturesSection content={section.content as FeaturesContent} onUpdate={onUpdateContent as any} staggerDisabled={staggerOff} staggerDuration={staggerDuration} staggerDelay={staggerDelay} />;
      case 'cta': return <CtaSection content={section.content as CtaContent} onUpdate={onUpdateContent as any} />;
      case 'testimonials': return <TestimonialsSection content={section.content as TestimonialsContent} onUpdate={onUpdateContent as any} staggerDisabled={staggerOff} staggerDuration={staggerDuration} staggerDelay={staggerDelay} />;
      case 'faq': return <FaqSection content={section.content as FaqContent} onUpdate={onUpdateContent as any} staggerDisabled={staggerOff} staggerDuration={staggerDuration} staggerDelay={staggerDelay} />;
      case 'footer': return <FooterSection content={section.content as FooterContent} onUpdate={onUpdateContent as any} />;
      case 'pricing': return <PricingSection content={section.content as PricingContent} onUpdate={onUpdateContent as any} staggerDisabled={staggerOff} staggerDuration={staggerDuration} staggerDelay={staggerDelay} />;
      case 'contact': return <ContactSection content={section.content as ContactContent} onUpdate={onUpdateContent as any} />;
      case 'stats': return <StatsSection content={section.content as StatsContent} onUpdate={onUpdateContent as any} staggerDisabled={staggerOff} staggerDuration={staggerDuration} staggerDelay={staggerDelay} />;
      case 'logobar': return <LogoBarSection content={section.content as LogoBarContent} onUpdate={onUpdateContent as any} />;
      case 'blank': return <BlankSection content={section.content as BlankContent} sectionId={section.id} onUpdate={onUpdateContent as any} selectedElementId={selectedElementId} onSelectElement={onSelectElement} />;
      default: return null;
    }
  };

  const animation = s.animation && s.animation !== 'none' ? s.animation : null;
  const variants = animation ? ANIMATION_VARIANTS[animation] : null;

  // Get extra elements from template sections
  const extraElements: PageElement[] = section.type !== 'blank' && (section.content as any).extraElements
    ? (section.content as any).extraElements
    : [];

  const inner = (
    <>
      {s.backgroundImage && s.backgroundOverlay && (
        <div className="absolute inset-0" style={{ backgroundColor: s.backgroundOverlay, zIndex: 0 }} />
      )}
      <div style={{ position: s.backgroundImage ? 'relative' : undefined, zIndex: s.backgroundImage ? 1 : undefined }}>
        {renderSection()}
        {/* Render extra elements for template sections with drag-and-drop */}
        {extraElements.length > 0 && (
          <div className="mx-auto max-w-4xl px-6 py-4 space-y-4">
            <SortableContext items={extraElements.map(el => el.id)} strategy={verticalListSortingStrategy}>
              {extraElements.map((el: PageElement) => (
                <SortableExtraElement
                  key={el.id}
                  element={el}
                  isEditing={!!onUpdateContent}
                  isSelected={selectedElementId === el.id}
                  onSelect={() => onSelectElement?.(el.id)}
                />
              ))}
            </SortableContext>
          </div>
        )}
      </div>
    </>
  );

  if (variants) {
    return (
      <motion.div
        ref={ref}
        style={{ ...sectionStyle, ...(animation === 'flip' ? { perspective: 1200 } : {}) }}
        id={s.anchorId || undefined}
        className={s.customClass || undefined}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        variants={variants}
        transition={{ duration: s.animationDuration ?? 0.6, delay: s.animationDelay ?? 0, ease: 'easeOut' }}
      >
        {inner}
      </motion.div>
    );
  }

  return (
    <div ref={ref} style={sectionStyle} id={s.anchorId || undefined} className={s.customClass || undefined}>
      {inner}
    </div>
  );
}

