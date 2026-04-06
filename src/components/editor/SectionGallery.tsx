import { SectionType, SECTION_LABELS, SECTION_DESCRIPTIONS } from '@/types/editor';
import { Menu, Layout, Megaphone, MessageSquare, HelpCircle, Columns, DollarSign, Mail, BarChart3, Image, Square } from 'lucide-react';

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

interface Props {
  sectionTypes: SectionType[];
  onSelect: (type: SectionType) => void;
}

export function SectionGallery({ sectionTypes, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-1.5 p-1">
      {sectionTypes.map((type) => {
        const Icon = SECTION_ICONS[type];
        return (
          <button
            key={type}
            onClick={() => onSelect(type)}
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
