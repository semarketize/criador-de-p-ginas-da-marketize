export type SectionType = 'navbar' | 'hero' | 'features' | 'cta' | 'testimonials' | 'faq' | 'footer' | 'pricing' | 'contact' | 'stats' | 'logobar' | 'blank';

export interface SectionStyle {
  backgroundColor?: string;
  paddingY?: number;
  customClass?: string;
  anchorId?: string;
  opacity?: number;
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  animation?: 'none' | 'fade' | 'slide-up' | 'slide-left' | 'bounce' | 'zoom' | 'shake' | 'blur-in' | 'flip' | 'rotate-in' | 'parallax';
  animationDuration?: number;
  animationDelay?: number;
  staggerDisabled?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
  visibleDesktop?: boolean;
  visibleMobile?: boolean;
  borderRadius?: number;
  backgroundImage?: string;
  backgroundOverlay?: string;
  mobilePaddingY?: number;
  mobileFontScale?: number;
}

// ── Common text styling for template sections ──

export interface TextStyle {
  color?: string;
  fontSize?: number;
  align?: 'left' | 'center' | 'right';
  fontWeight?: string;
}

// ── Element style for individual element spacing/sizing ──

export interface ElementStyle {
  marginTop?: number;
  marginBottom?: number;
  padding?: number;
  width?: string;
  backgroundColor?: string;
  mobileHidden?: boolean;
  mobileFontSize?: number;
  mobileWidth?: string;
  // Phase 1: Advanced styles
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none';
  borderRadiusTL?: number;
  borderRadiusTR?: number;
  borderRadiusBL?: number;
  borderRadiusBR?: number;
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  shadowColor?: string;
  gradient?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientDirection?: number;
  rotation?: number;
  scale?: number;
  animation?: 'none' | 'fade' | 'slide-up' | 'zoom' | 'bounce';
  hoverBgColor?: string;
  hoverScale?: number;
  zIndex?: number;
}

// ── Element types for blank sections ──

export type ElementType = 'text' | 'heading' | 'image' | 'button' | 'divider' | 'spacer' | 'icon' | 'video' | 'columns' | 'whatsapp' | 'countdown' | 'list' | 'badge' | 'social-icons' | 'map' | 'html-embed';

export interface CountdownElementProps {
  targetDate: string; // ISO string
  label?: string;
  expiredMessage?: string;
  variant?: 'boxes' | 'inline' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  bgColor?: string;
  textColor?: string;
  labelColor?: string;
}

export interface ElementBase {
  id: string;
  type: ElementType;
  props: Record<string, any>;
  elementStyle?: ElementStyle;
  locked?: boolean;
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
  fontSize?: number;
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

export interface ColumnsElementProps {
  layout: '50-50' | '33-33-33' | '30-70' | '70-30' | '25-50-25' | '25-25-25-25';
  columns: { elements: PageElement[] }[];
  gap?: number;
}

export interface WhatsAppElementProps {
  phone: string;
  message?: string;
  label?: string;
  position?: 'inline' | 'floating-right' | 'floating-left';
  size?: number;
  bgColor?: string;
}

export interface ListElementProps {
  items: string[];
  style?: 'bullet' | 'numbered' | 'icon';
  icon?: string;
  iconColor?: string;
  textColor?: string;
  fontSize?: number;
  gap?: number;
}

export interface BadgeElementProps {
  text: string;
  bgColor?: string;
  textColor?: string;
  borderRadius?: number;
  size?: 'sm' | 'md' | 'lg';
  align?: 'left' | 'center' | 'right';
}

export interface SocialIconsElementProps {
  links: { platform: string; url: string }[];
  size?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  gap?: number;
}

export interface MapElementProps {
  address: string;
  height?: number;
  zoom?: number;
}

export interface HtmlEmbedElementProps {
  code: string;
  height?: number;
}

export type PageElement = ElementBase;

// ── Section content types ──

export interface SectionBgStyle {
  bgColor?: string;
  textColor?: string;
  bgOpacity?: number;
  bgGradientEnabled?: boolean;
  bgGradientFrom?: string;
  bgGradientTo?: string;
  bgGradientDirection?: number;
}

export interface HeroContent extends SectionBgStyle {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl?: string;
  videoUrl?: string;
  logoUrl?: string;
  logoSize?: number;
  heroStats?: { value: string; label: string }[];
  variant: 'centered' | 'split' | 'minimal' | 'gradient' | 'full-image' | 'video-bg' | 'hero-video' | 'hero-stats';
  imageMode?: 'cover' | 'contain';
  imagePosition?: 'right' | 'left' | 'background' | 'below';
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  ctaStyle?: { bgColor?: string; textColor?: string; borderRadius?: number; fontSize?: number };
  extraElements?: PageElement[];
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
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  itemTitleColor?: string;
  itemDescColor?: string;
  iconColor?: string;
  iconBgColor?: string;
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
}

export interface CtaContent {
  title: string;
  subtitle: string;
  buttonText: string;
  buttonLink: string;
  variant: 'banner' | 'card' | 'minimal' | 'split-image' | 'gradient' | 'floating';
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  buttonStyle?: { bgColor?: string; textColor?: string; borderRadius?: number; fontSize?: number };
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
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
  columns?: number;
  titleStyle?: TextStyle;
  quoteColor?: string;
  authorColor?: string;
  cardBgColor?: string;
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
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
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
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
  titleStyle?: TextStyle;
  descriptionStyle?: TextStyle;
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
  linkColor?: string;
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
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  buttonStyle?: { bgColor?: string; textColor?: string; borderRadius?: number };
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
}

export interface ContactContent {
  title: string;
  subtitle: string;
  fields: { label: string; type: 'text' | 'email' | 'textarea'; required: boolean }[];
  buttonText: string;
  variant: 'simple' | 'split' | 'card' | 'minimal';
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  buttonStyle?: { bgColor?: string; textColor?: string; borderRadius?: number };
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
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
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  valueColor?: string;
  labelColor?: string;
  extraElements?: PageElement[];
  bgColor?: string;
  textColor?: string;
}

export interface LogoBarContent {
  title: string;
  logos: { name: string; imageUrl: string }[];
  variant: 'scroll' | 'grid' | 'minimal';
  extraElements?: PageElement[];
}

export interface NavbarLink {
  label: string;
  url: string;
}

export interface NavbarContent {
  logo: string;
  logoUrl?: string;
  links: NavbarLink[];
  ctaText?: string;
  ctaLink?: string;
  variant: 'simple' | 'centered' | 'minimal';
  sticky?: boolean;
  titleStyle?: TextStyle;
  bgColor?: string;
  linkColor?: string;
  linkHoverColor?: string;
  ctaStyle?: { bgColor?: string; textColor?: string; borderRadius?: number; fontSize?: number };
  extraElements?: PageElement[];
}

export interface BlankContent {
  elements: PageElement[];
  minHeight?: number;
}

export interface PageSeo {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  facebookPixelId?: string;
  googleAnalyticsId?: string;
  gtmId?: string;
}

export type SectionContent =
  | NavbarContent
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
  palette: 'slate' | 'blue' | 'emerald' | 'violet' | 'rose' | 'amber' | 'cyan' | 'indigo' | 'coral' | 'teal' | 'crimson' | 'luxury' | 'custom';
  fonts: 'modern' | 'classic' | 'bold';
  customPrimary?: string;
  customAccent?: string;
  seo?: PageSeo;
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
  navbar: 'Navegação',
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

export const SECTION_DESCRIPTIONS: Record<SectionType, string> = {
  navbar: 'Menu de navegação com logo e links',
  hero: 'Secção principal com título e chamada à ação',
  features: 'Lista de funcionalidades ou vantagens',
  cta: 'Chamada à ação com botão',
  testimonials: 'Depoimentos de clientes',
  faq: 'Perguntas e respostas frequentes',
  footer: 'Rodapé com links e informações',
  pricing: 'Tabela de preços e planos',
  contact: 'Formulário de contacto',
  stats: 'Números e estatísticas',
  logobar: 'Barra de logotipos de parceiros',
  blank: 'Secção em branco para design livre',
};

export const PALETTE_COLORS: Record<PageTheme['palette'], { primary: string; accent: string; name: string }> = {
  slate: { primary: 'hsl(220 20% 10%)', accent: 'hsl(220 90% 55%)', name: 'Cinza Profissional' },
  blue: { primary: 'hsl(220 90% 50%)', accent: 'hsl(200 90% 55%)', name: 'Azul Corporativo' },
  emerald: { primary: 'hsl(160 70% 40%)', accent: 'hsl(140 60% 45%)', name: 'Verde Natural' },
  violet: { primary: 'hsl(270 70% 55%)', accent: 'hsl(290 60% 50%)', name: 'Violeta Criativo' },
  rose: { primary: 'hsl(350 70% 55%)', accent: 'hsl(330 60% 50%)', name: 'Rosa Moderno' },
  amber: { primary: 'hsl(38 92% 50%)', accent: 'hsl(25 95% 53%)', name: 'Âmbar Dourado' },
  cyan: { primary: 'hsl(185 80% 42%)', accent: 'hsl(170 70% 45%)', name: 'Turquesa' },
  indigo: { primary: 'hsl(240 70% 50%)', accent: 'hsl(220 80% 60%)', name: 'Índigo Profundo' },
  coral: { primary: 'hsl(16 85% 60%)', accent: 'hsl(350 80% 55%)', name: 'Coral Vibrante' },
  teal: { primary: 'hsl(175 70% 35%)', accent: 'hsl(160 65% 40%)', name: 'Teal Sofisticado' },
  crimson: { primary: 'hsl(0 80% 45%)', accent: 'hsl(15 90% 50%)', name: 'Vermelho Intenso' },
  luxury: { primary: 'hsl(45 90% 48%)', accent: 'hsl(0 0% 10%)', name: 'Preto & Dourado' },
  custom: { primary: 'hsl(220 90% 50%)', accent: 'hsl(200 90% 55%)', name: 'Personalizado' },
};

export const AVAILABLE_ICONS = [
  'Zap', 'Shield', 'TrendingUp', 'Star', 'Heart', 'Globe',
  'Rocket', 'Target', 'Award', 'CheckCircle', 'Clock', 'Users',
  'BarChart', 'Lock', 'Mail', 'Phone', 'MapPin', 'Settings',
  'Lightbulb', 'Layers', 'Code', 'Database', 'Cloud', 'Cpu',
] as const;

export const COLUMN_LAYOUTS: { label: string; value: ColumnsElementProps['layout']; cols: number }[] = [
  { label: '50 / 50', value: '50-50', cols: 2 },
  { label: '33 / 33 / 33', value: '33-33-33', cols: 3 },
  { label: '30 / 70', value: '30-70', cols: 2 },
  { label: '70 / 30', value: '70-30', cols: 2 },
  { label: '25 / 50 / 25', value: '25-50-25', cols: 3 },
  { label: '25 × 4', value: '25-25-25-25', cols: 4 },
];

export function getColumnWidths(layout: ColumnsElementProps['layout']): string[] {
  switch (layout) {
    case '50-50': return ['50%', '50%'];
    case '33-33-33': return ['33.33%', '33.33%', '33.33%'];
    case '30-70': return ['30%', '70%'];
    case '70-30': return ['70%', '30%'];
    case '25-50-25': return ['25%', '50%', '25%'];
    case '25-25-25-25': return ['25%', '25%', '25%', '25%'];
    default: return ['50%', '50%'];
  }
}

export function createDefaultSection(type: SectionType, id: string, variant?: string): Section {
  const defaults: Record<SectionType, SectionContent> = {
    navbar: {
      logo: 'A Sua Empresa',
      links: [
        { label: 'Início', url: '#' },
        { label: 'Sobre', url: '#about' },
        { label: 'Serviços', url: '#services' },
        { label: 'Contacto', url: '#contact' },
      ],
      ctaText: 'Começar',
      ctaLink: '#',
      variant: 'simple',
      sticky: true,
    } as NavbarContent,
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

  const content = defaults[type];
  // Apply variant override if provided
  if (variant && content && 'variant' in content) {
    (content as any).variant = variant;
  }

  return { id, type, content, visible: true, style: {} };
}
