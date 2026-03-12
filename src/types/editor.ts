export type SectionType = 'hero' | 'features' | 'cta' | 'testimonials' | 'faq' | 'footer' | 'pricing' | 'contact' | 'stats' | 'logobar' | 'blank';

export interface SectionStyle {
  backgroundColor?: string;
  paddingY?: number;
  customClass?: string;
  anchorId?: string;
  opacity?: number;
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  animation?: 'none' | 'fade' | 'slide-up' | 'slide-left' | 'bounce' | 'zoom' | 'shake';
  visibleDesktop?: boolean;
  visibleMobile?: boolean;
  borderRadius?: number;
  backgroundImage?: string;
  backgroundOverlay?: string;
}

// ── Element types for blank sections ──

export type ElementType = 'text' | 'heading' | 'image' | 'button' | 'divider' | 'spacer' | 'icon' | 'video';

export interface ElementBase {
  id: string;
  type: ElementType;
  props: Record<string, any>;
}

export interface TextElementProps {
  text: string;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  italic?: boolean;
  underline?: boolean;
  lineThrough?: boolean;
}

export interface HeadingElementProps {
  text: string;
  level?: 'h1' | 'h2' | 'h3' | 'h4';
  align?: 'left' | 'center' | 'right';
  color?: string;
}

export interface ImageElementProps {
  src: string;
  alt?: string;
  borderRadius?: number;
  shadow?: boolean;
  maxWidth?: number;
}

export interface ButtonElementProps {
  text: string;
  link: string;
  bgColor?: string;
  textColor?: string;
  size?: 'sm' | 'md' | 'lg';
  borderRadius?: number;
  align?: 'left' | 'center' | 'right';
}

export interface DividerElementProps {
  style?: 'solid' | 'dashed' | 'dotted';
  color?: string;
  thickness?: number;
}

export interface SpacerElementProps {
  height: number;
}

export interface IconElementProps {
  icon: string;
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export interface VideoElementProps {
  url: string;
  aspectRatio?: '16/9' | '4/3' | '1/1';
}

export type PageElement = ElementBase;

// ── Section content types ──

export interface HeroContent {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl?: string;
  variant: 'centered' | 'split' | 'minimal' | 'gradient' | 'full-image' | 'video-bg';
}

export interface FeatureItem {
  icon: string;
  title: string;
  description: string;
}

export interface FeaturesContent {
  title: string;
  subtitle: string;
  items: FeatureItem[];
  variant: 'grid' | 'list' | 'cards' | 'icon-left' | 'bordered' | 'alternating';
  columns?: number;
}

export interface CtaContent {
  title: string;
  subtitle: string;
  buttonText: string;
  buttonLink: string;
  variant: 'banner' | 'card' | 'minimal' | 'split-image' | 'gradient' | 'floating';
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  avatarUrl?: string;
}

export interface TestimonialsContent {
  title: string;
  items: TestimonialItem[];
  variant: 'cards' | 'carousel' | 'simple' | 'large-quote' | 'minimal' | 'grid';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqContent {
  title: string;
  subtitle: string;
  items: FaqItem[];
  variant: 'accordion' | 'two-column' | 'cards' | 'minimal';
}

export interface FooterLink {
  label: string;
  url: string;
}

export interface FooterContent {
  companyName: string;
  description: string;
  links: FooterLink[];
  socialLinks: { platform: string; url: string }[];
  variant: 'simple' | 'columns' | 'minimal' | 'centered' | 'dark-gradient';
}

export interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaLink: string;
  highlighted: boolean;
}

export interface PricingContent {
  title: string;
  subtitle: string;
  plans: PricingPlan[];
  variant: 'cards' | 'comparison' | 'minimal' | 'gradient';
}

export interface ContactContent {
  title: string;
  subtitle: string;
  fields: { label: string; type: 'text' | 'email' | 'textarea'; required: boolean }[];
  buttonText: string;
  variant: 'simple' | 'split' | 'card' | 'minimal';
}

export interface StatItem {
  value: string;
  label: string;
  prefix?: string;
  suffix?: string;
}

export interface StatsContent {
  title: string;
  subtitle: string;
  items: StatItem[];
  variant: 'inline' | 'cards' | 'centered' | 'gradient';
}

export interface LogoBarContent {
  title: string;
  logos: { name: string; imageUrl: string }[];
  variant: 'scroll' | 'grid' | 'minimal';
}

export interface BlankContent {
  elements: PageElement[];
  minHeight?: number;
}

export type SectionContent =
  | HeroContent
  | FeaturesContent
  | CtaContent
  | TestimonialsContent
  | FaqContent
  | FooterContent
  | PricingContent
  | ContactContent
  | StatsContent
  | LogoBarContent
  | BlankContent;

export interface Section {
  id: string;
  type: SectionType;
  content: SectionContent;
  visible: boolean;
  style?: SectionStyle;
}

export interface PageTheme {
  palette: 'slate' | 'blue' | 'emerald' | 'violet' | 'rose';
  fonts: 'modern' | 'classic' | 'bold';
}

export interface Page {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  content: Section[];
  theme: PageTheme;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const SECTION_LABELS: Record<SectionType, string> = {
  hero: 'Hero',
  features: 'Funcionalidades',
  cta: 'Call to Action',
  testimonials: 'Testemunhos',
  faq: 'FAQ',
  footer: 'Rodapé',
  pricing: 'Preços',
  contact: 'Contacto',
  stats: 'Estatísticas',
  logobar: 'Logos',
  blank: 'Secção Livre',
};

export const PALETTE_COLORS: Record<PageTheme['palette'], { primary: string; accent: string; name: string }> = {
  slate: { primary: 'hsl(220 20% 10%)', accent: 'hsl(220 90% 55%)', name: 'Cinza Profissional' },
  blue: { primary: 'hsl(220 90% 50%)', accent: 'hsl(200 90% 55%)', name: 'Azul Corporativo' },
  emerald: { primary: 'hsl(160 70% 40%)', accent: 'hsl(140 60% 45%)', name: 'Verde Natural' },
  violet: { primary: 'hsl(270 70% 55%)', accent: 'hsl(290 60% 50%)', name: 'Violeta Criativo' },
  rose: { primary: 'hsl(350 70% 55%)', accent: 'hsl(330 60% 50%)', name: 'Rosa Moderno' },
};

export const AVAILABLE_ICONS = [
  'Zap', 'Shield', 'TrendingUp', 'Star', 'Heart', 'Globe',
  'Rocket', 'Target', 'Award', 'CheckCircle', 'Clock', 'Users',
  'BarChart', 'Lock', 'Mail', 'Phone', 'MapPin', 'Settings',
  'Lightbulb', 'Layers', 'Code', 'Database', 'Cloud', 'Cpu',
] as const;

export function createDefaultSection(type: SectionType, id: string): Section {
  const defaults: Record<SectionType, SectionContent> = {
    hero: {
      title: 'Transforme o seu negócio',
      subtitle: 'A solução ideal para fazer crescer a sua empresa com eficiência e resultados.',
      ctaText: 'Começar Agora',
      ctaLink: '#',
      variant: 'centered',
    } as HeroContent,
    features: {
      title: 'O que oferecemos',
      subtitle: 'Descubra as vantagens que fazem a diferença.',
      items: [
        { icon: 'Zap', title: 'Rápido', description: 'Resultados em tempo recorde.' },
        { icon: 'Shield', title: 'Seguro', description: 'Os seus dados sempre protegidos.' },
        { icon: 'TrendingUp', title: 'Eficiente', description: 'Maximize os seus resultados.' },
      ],
      variant: 'grid',
      columns: 3,
    } as FeaturesContent,
    cta: {
      title: 'Pronto para começar?',
      subtitle: 'Junte-se a centenas de empresas que já confiam em nós.',
      buttonText: 'Fale Connosco',
      buttonLink: '#',
      variant: 'banner',
    } as CtaContent,
    testimonials: {
      title: 'O que dizem os nossos clientes',
      items: [
        { quote: 'Excelente serviço! Recomendo a todos.', author: 'Maria Santos', role: 'CEO, TechCo', avatarUrl: '' },
        { quote: 'Transformou completamente o nosso negócio.', author: 'João Silva', role: 'Diretor, StartupXYZ', avatarUrl: '' },
      ],
      variant: 'cards',
    } as TestimonialsContent,
    faq: {
      title: 'Perguntas Frequentes',
      subtitle: 'Encontre respostas para as dúvidas mais comuns.',
      items: [
        { question: 'Como funciona?', answer: 'É simples e intuitivo. Basta seguir os passos indicados.' },
        { question: 'Qual o preço?', answer: 'Temos planos acessíveis para todos os tamanhos de empresa.' },
        { question: 'Posso cancelar a qualquer momento?', answer: 'Sim, sem compromisso ou taxas de cancelamento.' },
      ],
      variant: 'accordion',
    } as FaqContent,
    footer: {
      companyName: 'A Sua Empresa',
      description: 'Soluções inovadoras para o seu negócio.',
      links: [
        { label: 'Sobre', url: '#' },
        { label: 'Serviços', url: '#' },
        { label: 'Contacto', url: '#' },
      ],
      socialLinks: [],
      variant: 'simple',
    } as FooterContent,
    pricing: {
      title: 'Planos e Preços',
      subtitle: 'Escolha o plano ideal para o seu negócio.',
      plans: [
        { name: 'Básico', price: '19', period: '/mês', description: 'Para quem está a começar.', features: ['1 utilizador', '5 projetos', 'Suporte por email'], ctaText: 'Começar', ctaLink: '#', highlighted: false },
        { name: 'Profissional', price: '49', period: '/mês', description: 'Para equipas em crescimento.', features: ['5 utilizadores', 'Projetos ilimitados', 'Suporte prioritário', 'Relatórios avançados'], ctaText: 'Começar', ctaLink: '#', highlighted: true },
        { name: 'Empresa', price: '99', period: '/mês', description: 'Para grandes organizações.', features: ['Utilizadores ilimitados', 'Projetos ilimitados', 'Suporte dedicado', 'SLA garantido', 'API personalizada'], ctaText: 'Contactar', ctaLink: '#', highlighted: false },
      ],
      variant: 'cards',
    } as PricingContent,
    contact: {
      title: 'Entre em Contacto',
      subtitle: 'Envie-nos uma mensagem e responderemos o mais breve possível.',
      fields: [
        { label: 'Nome', type: 'text', required: true },
        { label: 'Email', type: 'email', required: true },
        { label: 'Mensagem', type: 'textarea', required: true },
      ],
      buttonText: 'Enviar Mensagem',
      variant: 'simple',
    } as ContactContent,
    stats: {
      title: 'Os nossos números',
      subtitle: 'Resultados que falam por si.',
      items: [
        { value: '500', label: 'Clientes satisfeitos', suffix: '+' },
        { value: '10', label: 'Anos de experiência', suffix: '+' },
        { value: '98', label: 'Taxa de satisfação', suffix: '%' },
        { value: '24', label: 'Suporte', suffix: '/7' },
      ],
      variant: 'inline',
    } as StatsContent,
    logobar: {
      title: 'Empresas que confiam em nós',
      logos: [
        { name: 'Empresa 1', imageUrl: '' },
        { name: 'Empresa 2', imageUrl: '' },
        { name: 'Empresa 3', imageUrl: '' },
        { name: 'Empresa 4', imageUrl: '' },
        { name: 'Empresa 5', imageUrl: '' },
      ],
      variant: 'grid',
    } as LogoBarContent,
    blank: {
      elements: [],
      minHeight: 200,
    } as BlankContent,
  };

  return { id, type, content: defaults[type], visible: true, style: {} };
}
