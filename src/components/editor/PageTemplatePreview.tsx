import { PageTemplateSection } from '@/data/pageTemplates';
import { SectionType } from '@/types/editor';

// Lightweight geometric previews for each section type + variant
function MiniBlock({ className = '' }: { className?: string }) {
  return <div className={`rounded-[1px] bg-muted-foreground/20 ${className}`} />;
}

function MiniBtn({ className = '', accent = false }: { className?: string; accent?: boolean }) {
  return <div className={`rounded-[1px] ${accent ? 'bg-primary/60' : 'bg-muted-foreground/30'} ${className}`} />;
}

function NavbarMini({ variant }: { variant?: string }) {
  return (
    <div className={`flex items-center ${variant === 'centered' ? 'justify-center' : 'justify-between'} gap-0.5 px-1 py-[2px]`}>
      <MiniBlock className="w-4 h-[2px]" />
      {variant !== 'minimal' && (
        <div className="flex gap-[2px]">
          <MiniBlock className="w-2 h-[1px]" />
          <MiniBlock className="w-2 h-[1px]" />
        </div>
      )}
      <MiniBtn className="w-3 h-[2px]" accent />
    </div>
  );
}

function HeroMini({ variant }: { variant?: string }) {
  if (variant === 'split') {
    return (
      <div className="flex items-center px-1 py-1 gap-1">
        <div className="flex-1 space-y-[2px]">
          <MiniBlock className="w-full h-[2px]" />
          <MiniBlock className="w-3/4 h-[1px]" />
          <MiniBtn className="w-4 h-[2px] mt-[2px]" accent />
        </div>
        <div className="w-5 h-6 rounded-[1px] bg-muted-foreground/15" />
      </div>
    );
  }
  const bg = variant === 'gradient' ? 'bg-gradient-to-br from-primary/20 to-primary/5'
    : variant === 'full-image' ? 'bg-muted-foreground/15'
    : variant === 'video-bg' ? 'bg-foreground/60' : '';
  return (
    <div className={`flex flex-col items-center justify-center px-1 py-2 ${bg}`}>
      <MiniBlock className={`w-3/4 h-[2px] ${variant === 'video-bg' ? 'bg-background/40' : ''}`} />
      <MiniBlock className={`w-1/2 h-[1px] mt-[2px] ${variant === 'video-bg' ? 'bg-background/30' : ''}`} />
      <MiniBtn className="w-4 h-[2px] mt-[3px]" accent />
    </div>
  );
}

function FeaturesMini({ variant }: { variant?: string }) {
  if (variant === 'list' || variant === 'icon-left') {
    return (
      <div className="px-1 py-1 space-y-[2px]">
        <MiniBlock className="w-1/2 h-[2px] mx-auto" />
        {[0, 1].map(i => (
          <div key={i} className="flex items-center gap-[2px]">
            <div className="w-2 h-2 rounded-[1px] bg-primary/20 shrink-0" />
            <MiniBlock className="flex-1 h-[1px]" />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="px-1 py-1 space-y-[2px]">
      <MiniBlock className="w-1/2 h-[2px] mx-auto" />
      <div className="grid grid-cols-3 gap-[2px]">
        {[0, 1, 2].map(i => (
          <div key={i} className={`flex flex-col items-center gap-[1px] ${variant === 'cards' || variant === 'bordered' ? 'border border-border/40 rounded-[1px] p-[1px]' : ''}`}>
            <div className="w-2 h-2 rounded-[1px] bg-primary/20" />
            <MiniBlock className="w-full h-[1px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CtaMini({ variant }: { variant?: string }) {
  const bg = variant === 'gradient' ? 'bg-gradient-to-r from-primary/20 to-primary/5'
    : variant === 'banner' ? 'bg-primary/10' : '';
  return (
    <div className={`flex flex-col items-center justify-center px-1 py-1.5 ${bg}`}>
      <MiniBlock className="w-3/4 h-[2px]" />
      <MiniBtn className="w-5 h-[2px] mt-[3px]" accent />
    </div>
  );
}

function TestimonialsMini({ variant }: { variant?: string }) {
  if (variant === 'large-quote') {
    return (
      <div className="flex flex-col items-center justify-center px-1 py-1">
        <span className="text-[6px] text-muted-foreground/50 leading-none">"</span>
        <MiniBlock className="w-3/4 h-[1px]" />
        <MiniBlock className="w-1/3 h-[1px] mt-[2px]" />
      </div>
    );
  }
  return (
    <div className="px-1 py-1 space-y-[2px]">
      <MiniBlock className="w-1/2 h-[2px] mx-auto" />
      <div className="flex gap-[2px]">
        {[0, 1].map(i => (
          <div key={i} className="flex-1 border border-border/30 rounded-[1px] p-[2px] space-y-[1px]">
            <MiniBlock className="w-full h-[1px]" />
            <MiniBlock className="w-2/3 h-[0.5px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

function PricingMini() {
  return (
    <div className="px-1 py-1 space-y-[2px]">
      <MiniBlock className="w-1/2 h-[2px] mx-auto" />
      <div className="flex gap-[2px] justify-center">
        {[0, 1, 2].map(i => (
          <div key={i} className={`flex-1 rounded-[1px] p-[1px] space-y-[1px] ${i === 1 ? 'border border-primary/40' : 'border border-border/30'}`}>
            <MiniBlock className="w-full h-[1px]" />
            <MiniBtn className="w-full h-[1px]" accent={i === 1} />
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqMini() {
  return (
    <div className="px-1 py-1 space-y-[2px]">
      <MiniBlock className="w-1/2 h-[2px] mx-auto" />
      {[0, 1].map(i => (
        <div key={i} className="border-b border-border/30 pb-[1px]">
          <MiniBlock className="w-3/4 h-[1px]" />
        </div>
      ))}
    </div>
  );
}

function FooterMini({ variant }: { variant?: string }) {
  if (variant === 'columns') {
    return (
      <div className="px-1 py-1 bg-muted-foreground/5 flex gap-1">
        <div className="flex-1 space-y-[1px]"><MiniBlock className="w-full h-[1px]" /><MiniBlock className="w-3/4 h-[0.5px]" /></div>
        <div className="flex-1 space-y-[1px]"><MiniBlock className="w-2/3 h-[0.5px]" /><MiniBlock className="w-2/3 h-[0.5px]" /></div>
      </div>
    );
  }
  return (
    <div className="px-1 py-1 bg-muted-foreground/5 flex flex-col items-center gap-[1px]">
      <MiniBlock className="w-1/3 h-[1px]" />
      <div className="flex gap-[2px]"><MiniBlock className="w-3 h-[0.5px]" /><MiniBlock className="w-3 h-[0.5px]" /></div>
    </div>
  );
}

function ContactMini({ variant }: { variant?: string }) {
  if (variant === 'split') {
    return (
      <div className="px-1 py-1 flex gap-1">
        <div className="flex-1 space-y-[2px]">
          <MiniBlock className="w-3/4 h-[2px]" />
          <MiniBlock className="w-full h-[1px]" />
        </div>
        <div className="flex-1 space-y-[1px]">
          <MiniBlock className="w-full h-[2px] rounded-[1px]" />
          <MiniBtn className="w-full h-[2px]" accent />
        </div>
      </div>
    );
  }
  return (
    <div className="px-1 py-1 flex flex-col items-center gap-[2px]">
      <MiniBlock className="w-1/2 h-[2px]" />
      <MiniBlock className="w-3/4 h-[2px] rounded-[1px]" />
      <MiniBtn className="w-1/2 h-[2px]" accent />
    </div>
  );
}

function StatsMini() {
  return (
    <div className="px-1 py-1 flex flex-col items-center">
      <MiniBlock className="w-1/2 h-[2px] mb-[2px]" />
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className="text-center space-y-[1px]">
            <MiniBlock className="w-3 h-[2px] mx-auto bg-primary/30" />
            <MiniBlock className="w-4 h-[0.5px] mx-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

function LogobarMini() {
  return (
    <div className="px-1 py-1 flex items-center justify-center gap-1">
      {[0, 1, 2, 3].map(i => (
        <MiniBlock key={i} className="w-4 h-2 rounded-[1px] bg-muted-foreground/10" />
      ))}
    </div>
  );
}

const SECTION_MINI: Record<SectionType, React.FC<{ variant?: string }>> = {
  navbar: NavbarMini,
  hero: HeroMini,
  features: FeaturesMini,
  cta: CtaMini,
  testimonials: TestimonialsMini,
  pricing: PricingMini,
  faq: FaqMini,
  footer: FooterMini,
  contact: ContactMini,
  stats: StatsMini,
  logobar: LogobarMini,
  blank: () => <div className="h-3 bg-muted/30" />,
};

interface Props {
  sections: PageTemplateSection[];
  className?: string;
}

export function PageTemplatePreview({ sections, className = '' }: Props) {
  return (
    <div className={`flex flex-col border border-border rounded-md overflow-hidden bg-background ${className}`}>
      {sections.map((s, i) => {
        const Component = SECTION_MINI[s.type];
        return <Component key={i} variant={s.variant} />;
      })}
    </div>
  );
}
