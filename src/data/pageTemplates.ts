import { SectionType, PageTheme } from '@/types/editor';

export interface PageTemplateSection {
  type: SectionType;
  variant?: string;
}

export interface PageTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  icon: string;
  sections: PageTemplateSection[];
  theme: PageTheme;
}

export type TemplateCategory = 'todos' | 'servicos' | 'ecommerce' | 'restauracao' | 'saude' | 'educacao' | 'imobiliario' | 'portfolio' | 'evento' | 'tecnologia' | 'landing' | 'institucional' | 'freelancer';

export const TEMPLATE_CATEGORIES: { value: TemplateCategory; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'servicos', label: 'Serviços' },
  { value: 'tecnologia', label: 'SaaS / Tech' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'restauracao', label: 'Restauração' },
  { value: 'saude', label: 'Saúde' },
  { value: 'educacao', label: 'Educação' },
  { value: 'imobiliario', label: 'Imobiliário' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'evento', label: 'Evento' },
  { value: 'landing', label: 'Landing Page' },
  { value: 'institucional', label: 'Institucional' },
  { value: 'freelancer', label: 'Freelancer' },
];

export const PAGE_TEMPLATES: PageTemplate[] = [
  {
    id: 'consultoria-premium',
    name: 'Consultoria Premium',
    description: 'Ideal para consultórios, escritórios de advocacia, contabilidade e serviços profissionais',
    category: 'servicos',
    icon: 'Briefcase',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'gradient' },
      { type: 'features', variant: 'cards' },
      { type: 'stats' },
      { type: 'testimonials', variant: 'cards' },
      { type: 'cta', variant: 'banner' },
      { type: 'faq', variant: 'accordion' },
      { type: 'footer', variant: 'columns' },
    ],
    theme: { palette: 'slate', fonts: 'modern' },
  },
  {
    id: 'clinica-saude',
    name: 'Clínica de Saúde',
    description: 'Para clínicas, dentistas, terapeutas e profissionais de saúde',
    category: 'saude',
    icon: 'Heart',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'split' },
      { type: 'features', variant: 'icon-left' },
      { type: 'testimonials', variant: 'simple' },
      { type: 'contact', variant: 'split' },
      { type: 'footer', variant: 'simple' },
    ],
    theme: { palette: 'emerald', fonts: 'modern' },
  },
  {
    id: 'restaurante',
    name: 'Restaurante',
    description: 'Para restaurantes, cafés, bares e serviços de catering',
    category: 'restauracao',
    icon: 'UtensilsCrossed',
    sections: [
      { type: 'navbar', variant: 'minimal' },
      { type: 'hero', variant: 'full-image' },
      { type: 'features', variant: 'grid' },
      { type: 'testimonials', variant: 'simple' },
      { type: 'contact', variant: 'simple' },
      { type: 'footer', variant: 'simple' },
    ],
    theme: { palette: 'rose', fonts: 'classic' },
  },
  {
    id: 'loja-online',
    name: 'Loja Online',
    description: 'Perfeito para e-commerce, lojas e catálogos de produtos',
    category: 'ecommerce',
    icon: 'ShoppingBag',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'split' },
      { type: 'features', variant: 'cards' },
      { type: 'pricing', variant: 'cards' },
      { type: 'testimonials', variant: 'cards' },
      { type: 'cta', variant: 'banner' },
      { type: 'footer', variant: 'columns' },
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },
  {
    id: 'curso-online',
    name: 'Curso Online',
    description: 'Para cursos, workshops, coaching e formação profissional',
    category: 'educacao',
    icon: 'GraduationCap',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'gradient' },
      { type: 'features', variant: 'list' },
      { type: 'pricing', variant: 'comparison' },
      { type: 'testimonials', variant: 'large-quote' },
      { type: 'faq', variant: 'accordion' },
      { type: 'footer', variant: 'simple' },
    ],
    theme: { palette: 'violet', fonts: 'bold' },
  },
  {
    id: 'portfolio-criativo',
    name: 'Portfolio Criativo',
    description: 'Para designers, fotógrafos, artistas e criativos',
    category: 'portfolio',
    icon: 'Palette',
    sections: [
      { type: 'navbar', variant: 'minimal' },
      { type: 'hero', variant: 'minimal' },
      { type: 'features', variant: 'cards' },
      { type: 'testimonials', variant: 'large-quote' },
      { type: 'contact', variant: 'simple' },
      { type: 'footer', variant: 'minimal' },
    ],
    theme: { palette: 'slate', fonts: 'bold' },
  },
  {
    id: 'imobiliaria',
    name: 'Imobiliária',
    description: 'Para imobiliárias, construtoras e agentes imobiliários',
    category: 'imobiliario',
    icon: 'Building',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'full-image' },
      { type: 'features', variant: 'bordered' },
      { type: 'stats' },
      { type: 'testimonials', variant: 'cards' },
      { type: 'contact', variant: 'split' },
      { type: 'footer', variant: 'columns' },
    ],
    theme: { palette: 'blue', fonts: 'classic' },
  },
  {
    id: 'evento-conferencia',
    name: 'Evento / Conferência',
    description: 'Para webinars, conferências, meetups e lançamentos',
    category: 'evento',
    icon: 'Calendar',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'gradient' },
      { type: 'features', variant: 'grid' },
      { type: 'pricing', variant: 'cards' },
      { type: 'faq', variant: 'accordion' },
      { type: 'cta', variant: 'floating' },
      { type: 'footer', variant: 'simple' },
    ],
    theme: { palette: 'violet', fonts: 'modern' },
  },
  {
    id: 'saas-app',
    name: 'SaaS / App',
    description: 'Para software, aplicações, plataformas e produtos digitais',
    category: 'tecnologia',
    icon: 'Rocket',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'split' },
      { type: 'logobar' },
      { type: 'features', variant: 'cards' },
      { type: 'pricing', variant: 'cards' },
      { type: 'testimonials', variant: 'cards' },
      { type: 'faq', variant: 'accordion' },
      { type: 'cta', variant: 'gradient' },
      { type: 'footer', variant: 'columns' },
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },
  {
    id: 'landing-simples',
    name: 'Landing Page Simples',
    description: 'Página de destino rápida e eficaz para campanhas e promoções',
    category: 'landing',
    icon: 'Zap',
    sections: [
      { type: 'hero', variant: 'centered' },
      { type: 'features', variant: 'grid' },
      { type: 'cta', variant: 'banner' },
      { type: 'footer', variant: 'simple' },
    ],
    theme: { palette: 'slate', fonts: 'modern' },
  },
  {
    id: 'freelancer',
    name: 'Freelancer',
    description: 'Para profissionais independentes, consultores e especialistas',
    category: 'freelancer',
    icon: 'User',
    sections: [
      { type: 'navbar', variant: 'minimal' },
      { type: 'hero', variant: 'minimal' },
      { type: 'features', variant: 'list' },
      { type: 'testimonials', variant: 'simple' },
      { type: 'contact', variant: 'simple' },
      { type: 'footer', variant: 'minimal' },
    ],
    theme: { palette: 'slate', fonts: 'classic' },
  },
  {
    id: 'institucional',
    name: 'Institucional',
    description: 'Para empresas, organizações, associações e entidades públicas',
    category: 'institucional',
    icon: 'Building2',
    sections: [
      { type: 'navbar', variant: 'simple' },
      { type: 'hero', variant: 'centered' },
      { type: 'features', variant: 'icon-left' },
      { type: 'stats' },
      { type: 'testimonials', variant: 'cards' },
      { type: 'contact', variant: 'simple' },
      { type: 'footer', variant: 'columns' },
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },
];
