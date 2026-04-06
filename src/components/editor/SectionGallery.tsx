import { SectionType, SECTION_LABELS, SECTION_DESCRIPTIONS } from '@/types/editor';
import { Menu, Layout, Megaphone, MessageSquare, HelpCircle, Columns, DollarSign, Mail, BarChart3, Image, Square, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

const SECTION_ICONS: Record<SectionType, React.ElementType> = {
  navbar: Menu,
  hero: Layout,
  features: Columns,
  cta: Megaphone,
  testimonials: MessageSquare,
  faq: HelpCircle,
  footer: Square,
  pricing: DollarSign,
  contact: Mail,
  stats: BarChart3,
  logobar: Image,
  blank: Square,
};

interface VariantOption {
  value: string;
  label: string;
  preview: React.ReactNode;
}

const SECTION_VARIANTS: Partial<Record<SectionType, VariantOption[]>> = {
  navbar: [
    { value: 'simple', label: 'Simples', preview: <NavbarPreview variant="simple" /> },
    { value: 'centered', label: 'Centrado', preview: <NavbarPreview variant="centered" /> },
    { value: 'minimal', label: 'Mínimo', preview: <NavbarPreview variant="minimal" /> },
  ],
  hero: [
    { value: 'centered', label: 'Centrado', preview: <HeroPreview variant="centered" /> },
    { value: 'split', label: 'Dividido', preview: <HeroPreview variant="split" /> },
    { value: 'minimal', label: 'Minimalista', preview: <HeroPreview variant="minimal" /> },
    { value: 'gradient', label: 'Gradiente', preview: <HeroPreview variant="gradient" /> },
    { value: 'full-image', label: 'Imagem Fundo', preview: <HeroPreview variant="full-image" /> },
    { value: 'video-bg', label: 'Fundo Escuro', preview: <HeroPreview variant="video-bg" /> },
    { value: 'hero-video', label: 'Com Vídeo', preview: <HeroPreview variant="hero-video" /> },
    { value: 'hero-stats', label: 'Com Stats', preview: <HeroPreview variant="hero-stats" /> },
  ],
  features: [
    { value: 'grid', label: 'Grelha', preview: <FeaturesPreview variant="grid" /> },
    { value: 'cards', label: 'Cartões', preview: <FeaturesPreview variant="cards" /> },
    { value: 'list', label: 'Lista', preview: <FeaturesPreview variant="list" /> },
    { value: 'icon-left', label: 'Ícone Esq.', preview: <FeaturesPreview variant="icon-left" /> },
    { value: 'bordered', label: 'Com Bordas', preview: <FeaturesPreview variant="bordered" /> },
    { value: 'alternating', label: 'Alternado', preview: <FeaturesPreview variant="alternating" /> },
  ],
  cta: [
    { value: 'banner', label: 'Banner', preview: <CtaPreview variant="banner" /> },
    { value: 'card', label: 'Cartão', preview: <CtaPreview variant="card" /> },
    { value: 'minimal', label: 'Minimalista', preview: <CtaPreview variant="minimal" /> },
    { value: 'gradient', label: 'Gradiente', preview: <CtaPreview variant="gradient" /> },
    { value: 'floating', label: 'Flutuante', preview: <CtaPreview variant="floating" /> },
    { value: 'split-image', label: 'Com Imagem', preview: <CtaPreview variant="split-image" /> },
  ],
  testimonials: [
    { value: 'cards', label: 'Cartões', preview: <TestimonialsPreview variant="cards" /> },
    { value: 'simple', label: 'Simples', preview: <TestimonialsPreview variant="simple" /> },
    { value: 'large-quote', label: 'Citação', preview: <TestimonialsPreview variant="large-quote" /> },
    { value: 'minimal', label: 'Mínimo', preview: <TestimonialsPreview variant="minimal" /> },
    { value: 'carousel', label: 'Carrossel', preview: <TestimonialsPreview variant="carousel" /> },
    { value: 'grid', label: 'Grelha', preview: <TestimonialsPreview variant="grid" /> },
  ],
  pricing: [
    { value: 'cards', label: 'Cards', preview: <PricingPreview variant="cards" /> },
    { value: 'comparison', label: 'Comparação', preview: <PricingPreview variant="comparison" /> },
    { value: 'minimal', label: 'Minimalista', preview: <PricingPreview variant="minimal" /> },
    { value: 'gradient', label: 'Gradiente', preview: <PricingPreview variant="gradient" /> },
  ],
  faq: [
    { value: 'accordion', label: 'Acordeão', preview: <FaqPreview variant="accordion" /> },
    { value: 'two-column', label: 'Duas Colunas', preview: <FaqPreview variant="two-column" /> },
    { value: 'cards', label: 'Cartões', preview: <FaqPreview variant="cards" /> },
  ],
  footer: [
    { value: 'simple', label: 'Simples', preview: <FooterPreview variant="simple" /> },
    { value: 'columns', label: 'Colunas', preview: <FooterPreview variant="columns" /> },
    { value: 'centered', label: 'Centrado', preview: <FooterPreview variant="centered" /> },
    { value: 'dark-gradient', label: 'Escuro', preview: <FooterPreview variant="dark-gradient" /> },
  ],
  contact: [
    { value: 'simple', label: 'Simples', preview: <ContactPreview variant="simple" /> },
    { value: 'split', label: 'Dividido', preview: <ContactPreview variant="split" /> },
    { value: 'card', label: 'Card', preview: <ContactPreview variant="card" /> },
    { value: 'minimal', label: 'Mínimo', preview: <ContactPreview variant="minimal" /> },
  ],
  stats: [
    { value: 'inline', label: 'Em Linha', preview: <StatsPreview variant="inline" /> },
    { value: 'cards', label: 'Cards', preview: <StatsPreview variant="cards" /> },
    { value: 'centered', label: 'Centrado', preview: <StatsPreview variant="centered" /> },
    { value: 'gradient', label: 'Gradiente', preview: <StatsPreview variant="gradient" /> },
  ],
};

// ── Mini preview components ──

function MiniBlock({ className = '' }: { className?: string }) {
  return <div className={`rounded-sm bg-muted-foreground/20 ${className}`} />;
}

function MiniBtn({ className = '', accent = false }: { className?: string; accent?: boolean }) {
  return <div className={`rounded-sm ${accent ? 'bg-primary/60' : 'bg-muted-foreground/30'} ${className}`} />;
}

function NavbarPreview({ variant }: { variant: string }) {
  return (
    <div className="w-full h-full flex flex-col p-1.5">
      <div className={`flex items-center ${variant === 'centered' ? 'justify-center' : 'justify-between'} gap-1`}>
        <MiniBlock className="w-6 h-1.5" />
        {variant !== 'minimal' && (
          <div className="flex gap-0.5">
            <MiniBlock className="w-4 h-1" />
            <MiniBlock className="w-4 h-1" />
            <MiniBlock className="w-4 h-1" />
          </div>
        )}
        <MiniBtn className="w-5 h-2" accent />
      </div>
    </div>
  );
}

function HeroPreview({ variant }: { variant: string }) {
  if (variant === 'split' || variant === 'hero-video') {
    return (
      <div className="w-full h-full flex items-center p-2 gap-2">
        <div className="flex-1 space-y-1">
          <MiniBlock className="w-full h-2" />
          <MiniBlock className="w-3/4 h-1" />
          <MiniBtn className="w-6 h-2 mt-1" accent />
        </div>
        <div className={`w-8 h-10 rounded ${variant === 'hero-video' ? 'bg-primary/15 flex items-center justify-center' : 'bg-muted-foreground/15'}`}>
          {variant === 'hero-video' && <div className="w-0 h-0 border-l-[4px] border-l-primary/40 border-y-[3px] border-y-transparent ml-0.5" />}
        </div>
      </div>
    );
  }
  if (variant === 'hero-stats') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-2">
        <MiniBlock className="w-3/4 h-2" />
        <MiniBlock className="w-1/2 h-1 mt-1" />
        <MiniBtn className="w-6 h-2 mt-1" accent />
        <div className="flex gap-2 mt-1.5 w-full justify-center border-t border-border/30 pt-1">
          {[0, 1, 2].map(i => (
            <div key={i} className="text-center">
              <MiniBlock className="w-4 h-1.5 bg-primary/30" />
              <MiniBlock className="w-5 h-0.5 mt-0.5" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (variant === 'gradient' || variant === 'video-bg' || variant === 'full-image') {
    return (
      <div className={`w-full h-full flex flex-col items-center justify-center p-2 rounded ${variant === 'gradient' ? 'bg-gradient-to-br from-primary/30 to-primary/10' : variant === 'full-image' ? 'bg-muted-foreground/20' : 'bg-foreground/80'}`}>
        <MiniBlock className={`w-3/4 h-2 ${variant === 'video-bg' ? 'bg-background/40' : ''}`} />
        <MiniBlock className={`w-1/2 h-1 mt-1 ${variant === 'video-bg' ? 'bg-background/30' : ''}`} />
        <MiniBtn className="w-6 h-2 mt-1.5" accent />
      </div>
    );
  }
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-2">
      <MiniBlock className="w-3/4 h-2" />
      <MiniBlock className="w-1/2 h-1 mt-1" />
      <MiniBtn className="w-6 h-2 mt-1.5" accent />
    </div>
  );
}

function FeaturesPreview({ variant }: { variant: string }) {
  if (variant === 'alternating') {
    return (
      <div className="w-full h-full p-2 space-y-1">
        <MiniBlock className="w-1/2 h-1.5 mx-auto" />
        {[0, 1].map(i => (
          <div key={i} className={`flex items-center gap-1 ${i % 2 !== 0 ? 'flex-row-reverse' : ''}`}>
            <div className="w-4 h-4 rounded bg-primary/20 shrink-0" />
            <div className="flex-1 space-y-0.5">
              <MiniBlock className="w-3/4 h-1" />
              <MiniBlock className="w-full h-0.5" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (variant === 'list' || variant === 'icon-left') {
    return (
      <div className="w-full h-full p-2 space-y-1">
        <MiniBlock className="w-1/2 h-1.5 mx-auto" />
        {[0, 1, 2].map(i => (
          <div key={i} className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-primary/20 shrink-0" />
            <MiniBlock className="flex-1 h-1" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="w-full h-full p-2 space-y-1.5">
      <MiniBlock className="w-1/2 h-1.5 mx-auto" />
      <div className="grid grid-cols-3 gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className={`flex flex-col items-center gap-0.5 p-1 ${variant === 'cards' || variant === 'bordered' ? 'border border-border/50 rounded' : ''}`}>
            <div className="w-3 h-3 rounded bg-primary/20" />
            <MiniBlock className="w-full h-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CtaPreview({ variant }: { variant: string }) {
  const inner = (
    <>
      <MiniBlock className="w-3/4 h-2" />
      <MiniBlock className="w-1/2 h-1 mt-1" />
      <MiniBtn className="w-8 h-2 mt-1.5" accent />
    </>
  );
  if (variant === 'split-image') {
    return (
      <div className="w-full h-full flex items-center p-2 gap-1.5">
        <div className="flex-1 bg-primary/15 rounded p-1.5 flex flex-col">
          <MiniBlock className="w-3/4 h-1.5 bg-background/40" />
          <MiniBlock className="w-1/2 h-1 mt-0.5 bg-background/30" />
          <MiniBtn className="w-6 h-1.5 mt-1" />
        </div>
        <div className="w-8 h-12 rounded bg-muted-foreground/15" />
      </div>
    );
  }
  if (variant === 'card' || variant === 'floating') {
    return (
      <div className="w-full h-full flex items-center justify-center p-2">
        <div className={`border border-border rounded-lg p-2 flex flex-col items-center ${variant === 'floating' ? 'shadow-md' : ''}`}>
          {inner}
        </div>
      </div>
    );
  }
  if (variant === 'gradient') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-2 bg-gradient-to-r from-primary/25 to-primary/10 rounded">
        {inner}
      </div>
    );
  }
  if (variant === 'banner') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-2 bg-primary/15 rounded">
        {inner}
      </div>
    );
  }
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-2">
      {inner}
    </div>
  );
}

function TestimonialsPreview({ variant }: { variant: string }) {
  if (variant === 'large-quote') {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-2">
        <div className="text-[8px] text-muted-foreground/60 leading-none">"</div>
        <MiniBlock className="w-3/4 h-1.5" />
        <MiniBlock className="w-1/3 h-1 mt-1" />
      </div>
    );
  }
  if (variant === 'minimal') {
    return (
      <div className="w-full h-full p-2 space-y-1">
        <MiniBlock className="w-1/2 h-1.5 mx-auto" />
        {[0, 1].map(i => (
          <div key={i} className="border-l-2 border-primary/30 pl-1.5 space-y-0.5">
            <MiniBlock className="w-full h-1" />
            <MiniBlock className="w-1/2 h-0.5" />
          </div>
        ))}
      </div>
    );
  }
  if (variant === 'carousel') {
    return (
      <div className="w-full h-full p-2 space-y-1">
        <MiniBlock className="w-1/2 h-1.5 mx-auto" />
        <div className="flex gap-1 overflow-hidden">
          {[0, 1, 2].map(i => (
            <div key={i} className="flex-shrink-0 w-2/3 border border-border/40 rounded p-1 space-y-0.5">
              <MiniBlock className="w-full h-1" />
              <MiniBlock className="w-2/3 h-0.5" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-full p-2 space-y-1">
      <MiniBlock className="w-1/2 h-1.5 mx-auto" />
      <div className={`${variant === 'grid' ? 'grid grid-cols-2' : 'flex'} gap-1`}>
        {[0, 1].map(i => (
          <div key={i} className="flex-1 border border-border/40 rounded p-1 space-y-0.5">
            <MiniBlock className="w-full h-1" />
            <MiniBlock className="w-2/3 h-0.5" />
          </div>
        ))}
      </div>
    </div>
  );
}

function PricingPreview({ variant }: { variant: string }) {
  if (variant === 'comparison') {
    return (
      <div className="w-full h-full p-2 space-y-1">
        <MiniBlock className="w-1/2 h-1.5 mx-auto" />
        <div className="border border-border/40 rounded p-1 space-y-0.5">
          <div className="flex gap-1"><MiniBlock className="flex-1 h-1" /><MiniBlock className="flex-1 h-1" /><MiniBlock className="flex-1 h-1" /></div>
          <div className="flex gap-1"><MiniBlock className="flex-1 h-0.5" /><MiniBlock className="flex-1 h-0.5" /><MiniBlock className="flex-1 h-0.5" /></div>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-full p-2 space-y-1">
      <MiniBlock className="w-1/2 h-1.5 mx-auto" />
      <div className="flex gap-1 justify-center">
        {[0, 1, 2].map(i => (
          <div key={i} className={`flex-1 rounded p-1 space-y-0.5 ${i === 1 ? 'border-2 border-primary/40' : 'border border-border/40'} ${variant === 'gradient' && i === 1 ? 'bg-primary/15' : ''}`}>
            <MiniBlock className="w-full h-1" />
            <MiniBlock className="w-2/3 h-2 mx-auto" />
            <MiniBtn className="w-full h-1.5" accent={i === 1} />
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqPreview({ variant }: { variant: string }) {
  if (variant === 'two-column') {
    return (
      <div className="w-full h-full p-2 space-y-1">
        <MiniBlock className="w-1/2 h-1.5 mx-auto" />
        <div className="grid grid-cols-2 gap-1">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="space-y-0.5">
              <MiniBlock className="w-full h-1" />
              <MiniBlock className="w-3/4 h-0.5" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-full p-2 space-y-1">
      <MiniBlock className="w-1/2 h-1.5 mx-auto" />
      {[0, 1, 2].map(i => (
        <div key={i} className={`${variant === 'cards' ? 'border border-border/40 rounded p-0.5' : 'border-b border-border/30 pb-0.5'}`}>
          <MiniBlock className="w-3/4 h-1" />
        </div>
      ))}
    </div>
  );
}

function FooterPreview({ variant }: { variant: string }) {
  if (variant === 'columns') {
    return (
      <div className="w-full h-full p-2 bg-muted-foreground/5 flex gap-2">
        <div className="flex-1 space-y-0.5"><MiniBlock className="w-full h-1.5" /><MiniBlock className="w-3/4 h-0.5" /></div>
        <div className="flex-1 space-y-0.5"><MiniBlock className="w-2/3 h-0.5" /><MiniBlock className="w-2/3 h-0.5" /><MiniBlock className="w-2/3 h-0.5" /></div>
        <div className="flex-1 space-y-0.5"><MiniBlock className="w-2/3 h-0.5" /><MiniBlock className="w-2/3 h-0.5" /></div>
      </div>
    );
  }
  if (variant === 'dark-gradient') {
    return (
      <div className="w-full h-full p-2 bg-foreground/80 rounded flex flex-col items-center justify-center gap-0.5">
        <MiniBlock className="w-1/2 h-1.5 bg-background/30" />
        <MiniBlock className="w-1/3 h-0.5 bg-background/20" />
      </div>
    );
  }
  return (
    <div className="w-full h-full p-2 bg-muted-foreground/5 flex flex-col items-center justify-center gap-0.5">
      <MiniBlock className="w-1/3 h-1.5" />
      <div className="flex gap-1"><MiniBlock className="w-4 h-0.5" /><MiniBlock className="w-4 h-0.5" /><MiniBlock className="w-4 h-0.5" /></div>
    </div>
  );
}

function ContactPreview({ variant }: { variant: string }) {
  if (variant === 'split') {
    return (
      <div className="w-full h-full p-2 flex gap-2">
        <div className="flex-1 space-y-1">
          <MiniBlock className="w-3/4 h-1.5" />
          <MiniBlock className="w-full h-1" />
        </div>
        <div className="flex-1 space-y-0.5">
          <MiniBlock className="w-full h-2 rounded" />
          <MiniBlock className="w-full h-2 rounded" />
          <MiniBtn className="w-full h-2" accent />
        </div>
      </div>
    );
  }
  if (variant === 'minimal') {
    return (
      <div className="w-full h-full p-2 flex flex-col items-center justify-center gap-0.5">
        <MiniBlock className="w-1/3 h-1.5" />
        <MiniBlock className="w-1/4 h-0.5" />
        <div className="w-1/2 space-y-0.5 mt-1">
          <MiniBlock className="w-full h-1.5 rounded" />
          <MiniBlock className="w-full h-1.5 rounded" />
          <MiniBtn className="w-full h-1.5" accent />
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-full p-2 flex flex-col items-center justify-center gap-0.5">
      <MiniBlock className="w-1/2 h-1.5" />
      <div className={`w-3/4 space-y-0.5 ${variant === 'card' ? 'border border-border/40 rounded p-1' : ''}`}>
        <MiniBlock className="w-full h-2 rounded" />
        <MiniBlock className="w-full h-2 rounded" />
        <MiniBtn className="w-full h-2" accent />
      </div>
    </div>
  );
}

function StatsPreview({ variant }: { variant: string }) {
  return (
    <div className={`w-full h-full p-2 flex flex-col items-center justify-center ${variant === 'gradient' ? 'bg-primary/10 rounded' : ''}`}>
      <MiniBlock className="w-1/2 h-1.5 mx-auto mb-1" />
      <div className={`flex gap-1.5 ${variant === 'cards' ? '' : ''}`}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`text-center space-y-0.5 ${variant === 'cards' ? 'border border-border/40 rounded px-1 py-0.5' : ''}`}>
            <MiniBlock className="w-4 h-2 mx-auto bg-primary/30" />
            <MiniBlock className="w-5 h-0.5 mx-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main component ──

interface Props {
  sectionTypes: SectionType[];
  onSelect: (type: SectionType, variant?: string) => void;
}

export function SectionGallery({ sectionTypes, onSelect }: Props) {
  const [selectedType, setSelectedType] = useState<SectionType | null>(null);

  const variants = selectedType ? SECTION_VARIANTS[selectedType] : null;

  // If a type has no variants or is "blank"/"logobar", select immediately
  const handleTypeClick = (type: SectionType) => {
    const typeVariants = SECTION_VARIANTS[type];
    if (!typeVariants || typeVariants.length === 0) {
      onSelect(type);
      return;
    }
    setSelectedType(type);
  };

  const handleVariantClick = (variant: string) => {
    if (selectedType) {
      onSelect(selectedType, variant);
      setSelectedType(null);
    }
  };

  // Step 2: variant picker
  if (selectedType && variants) {
    return (
      <div className="p-1">
        <button
          onClick={() => setSelectedType(null)}
          className="flex items-center gap-1.5 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-1"
        >
          <ArrowLeft className="h-3 w-3" />
          <span>Voltar</span>
        </button>
        <p className="px-2 text-xs font-semibold text-foreground mb-2">{SECTION_LABELS[selectedType]} — Escolha o layout</p>
        <div className="grid grid-cols-2 gap-2 px-1">
          {variants.map((v) => (
            <button
              key={v.value}
              onClick={() => handleVariantClick(v.value)}
              className="flex flex-col rounded-lg border border-border hover:border-primary/50 hover:shadow-sm transition-all overflow-hidden group"
            >
              <div className="w-full h-16 bg-muted/50 group-hover:bg-primary/5 transition-colors flex items-center justify-center">
                {v.preview}
              </div>
              <div className="px-2 py-1.5 text-center">
                <p className="text-[11px] font-medium text-foreground">{v.label}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 1: type picker
  return (
    <div className="grid grid-cols-2 gap-1.5 p-1">
      {sectionTypes.map((type) => {
        const Icon = SECTION_ICONS[type];
        return (
          <button
            key={type}
            onClick={() => handleTypeClick(type)}
            className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <Icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div>
              <p className="text-xs font-medium text-foreground leading-tight">{SECTION_LABELS[type]}</p>
              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5 line-clamp-2">{SECTION_DESCRIPTIONS[type]}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
