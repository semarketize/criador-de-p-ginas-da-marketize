import { SectionType, PageTheme } from '@/types/editor';

export interface PageTemplateSection {
  type: SectionType;
  variant?: string;
  contentOverrides?: Record<string, any>;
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

export type TemplateCategory = 'todos' | 'servicos' | 'ecommerce' | 'restauracao' | 'saude' | 'educacao' | 'imobiliario' | 'portfolio' | 'evento' | 'tecnologia' | 'landing' | 'institucional' | 'freelancer' | 'viagens' | 'animais' | 'fitness' | 'juridico' | 'fotografia' | 'dentista' | 'beleza' | 'coworking' | 'ong';

export const TEMPLATE_CATEGORIES: { value: TemplateCategory; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'servicos', label: 'Serviços' },
  { value: 'tecnologia', label: 'SaaS / Tech' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'restauracao', label: 'Restauração' },
  { value: 'saude', label: 'Saúde' },
  { value: 'fitness', label: 'Ginásio' },
  { value: 'educacao', label: 'Educação' },
  { value: 'imobiliario', label: 'Imobiliário' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'fotografia', label: 'Fotografia' },
  { value: 'evento', label: 'Evento' },
  { value: 'viagens', label: 'Viagens' },
  { value: 'animais', label: 'Pet Shop' },
  { value: 'juridico', label: 'Jurídico' },
  { value: 'dentista', label: 'Dentista' },
  { value: 'beleza', label: 'Beleza' },
  { value: 'coworking', label: 'Coworking' },
  { value: 'ong', label: 'ONG' },
  { value: 'landing', label: 'Landing Page' },
  { value: 'institucional', label: 'Institucional' },
  { value: 'freelancer', label: 'Freelancer' },
];

export const PAGE_TEMPLATES: PageTemplate[] = [
  // ─── Consultoria Premium ───
  {
    id: 'consultoria-premium',
    name: 'Consultoria Premium',
    description: 'Ideal para consultórios, escritórios de advocacia, contabilidade e serviços profissionais',
    category: 'servicos',
    icon: 'Briefcase',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Apex Consulting', ctaText: 'Agendar Consulta' } },
      { type: 'hero', variant: 'gradient', contentOverrides: {
        title: 'Estratégia e Resultados para o Seu Negócio',
        subtitle: 'Mais de 15 anos a transformar empresas com consultoria especializada em gestão, finanças e crescimento sustentável.',
        ctaText: 'Agendar Consulta Gratuita',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Os Nossos Serviços',
        subtitle: 'Soluções à medida para cada fase do seu negócio.',
        items: [
          { icon: 'TrendingUp', title: 'Consultoria Estratégica', description: 'Definimos o caminho para o crescimento sustentável da sua empresa.' },
          { icon: 'BarChart', title: 'Análise Financeira', description: 'Otimizamos os seus custos e maximizamos a rentabilidade.' },
          { icon: 'Users', title: 'Gestão de Equipas', description: 'Desenvolvemos líderes e equipas de alto desempenho.' },
          { icon: 'Shield', title: 'Compliance & Regulação', description: 'Garantimos conformidade legal em todas as operações.' },
        ],
      }},
      { type: 'stats', contentOverrides: {
        title: 'Resultados Comprovados',
        subtitle: 'Números que demonstram o nosso compromisso com a excelência.',
        items: [
          { value: '350', label: 'Empresas assessoradas', suffix: '+' },
          { value: '15', label: 'Anos de mercado', suffix: '+' },
          { value: '97', label: 'Taxa de retenção', suffix: '%' },
          { value: '40', label: 'Crescimento médio dos clientes', suffix: '%' },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'O Que Dizem os Nossos Clientes',
        items: [
          { quote: 'A Apex transformou a nossa visão estratégica. O faturamento cresceu 60% em apenas 18 meses.', author: 'Ana Rodrigues', role: 'CEO, TechNova' },
          { quote: 'Profissionalismo e dedicação excepcionais. Recomendo a qualquer empresa que queira crescer.', author: 'Pedro Almeida', role: 'Diretor Financeiro, GreenCorp' },
        ],
      }},
      { type: 'cta', variant: 'banner', contentOverrides: {
        title: 'Pronto Para Levar o Seu Negócio ao Próximo Nível?',
        subtitle: 'Agende uma sessão estratégica gratuita de 30 minutos com os nossos especialistas.',
        buttonText: 'Agendar Sessão Gratuita',
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        subtitle: 'Tire as suas dúvidas sobre os nossos serviços.',
        items: [
          { question: 'Como funciona a primeira consulta?', answer: 'Oferecemos uma sessão estratégica gratuita de 30 minutos onde analisamos o seu negócio e identificamos oportunidades de melhoria.' },
          { question: 'Trabalham com empresas de que dimensão?', answer: 'Trabalhamos com PMEs e grandes empresas, adaptando as nossas soluções à dimensão e necessidades de cada cliente.' },
          { question: 'Qual é o investimento médio?', answer: 'Os nossos pacotes começam nos 500€/mês. Cada proposta é personalizada com base no diagnóstico inicial.' },
        ],
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'Apex Consulting',
        description: 'Consultoria estratégica para empresas que querem crescer com solidez e visão.',
      }},
    ],
    theme: { palette: 'slate', fonts: 'modern' },
  },

  // ─── Clínica de Saúde ───
  {
    id: 'clinica-saude',
    name: 'Clínica de Saúde',
    description: 'Para clínicas, dentistas, terapeutas e profissionais de saúde',
    category: 'saude',
    icon: 'Heart',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Clínica Viva', ctaText: 'Marcar Consulta' } },
      { type: 'hero', variant: 'split', contentOverrides: {
        title: 'O Seu Bem-Estar É a Nossa Prioridade',
        subtitle: 'Cuidados de saúde personalizados com uma equipa médica de excelência. Tecnologia avançada e atendimento humanizado.',
        ctaText: 'Marcar Consulta',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'icon-left', contentOverrides: {
        title: 'As Nossas Especialidades',
        subtitle: 'Uma equipa multidisciplinar ao seu serviço.',
        items: [
          { icon: 'Heart', title: 'Medicina Geral', description: 'Consultas de rotina, check-ups completos e acompanhamento contínuo da sua saúde.' },
          { icon: 'Star', title: 'Medicina Dentária', description: 'Ortodontia, implantes, branqueamento e tratamentos estéticos de última geração.' },
          { icon: 'Lightbulb', title: 'Psicologia Clínica', description: 'Apoio psicológico individualizado para crianças, adolescentes e adultos.' },
          { icon: 'Shield', title: 'Fisioterapia', description: 'Recuperação funcional, terapia manual e reabilitação pós-operatória.' },
        ],
      }},
      { type: 'testimonials', variant: 'simple', contentOverrides: {
        title: 'Testemunhos dos Nossos Pacientes',
        items: [
          { quote: 'Excelente atendimento! A equipa é muito profissional e atenciosa. Sinto-me sempre bem cuidada.', author: 'Sofia Martins', role: 'Paciente há 3 anos' },
          { quote: 'Finalmente encontrei uma clínica onde confio plenamente. O Dr. Carlos é fantástico.', author: 'Ricardo Ferreira', role: 'Paciente de Medicina Dentária' },
        ],
      }},
      { type: 'contact', variant: 'split', contentOverrides: {
        title: 'Marque a Sua Consulta',
        subtitle: 'Preencha o formulário e entraremos em contacto para agendar a sua consulta.',
        fields: [
          { label: 'Nome completo', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Especialidade pretendida', type: 'text', required: false },
          { label: 'Mensagem ou preferência de horário', type: 'textarea', required: false },
        ],
        buttonText: 'Solicitar Marcação',
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'Clínica Viva',
        description: 'Rua da Saúde, 123 · Lisboa · Tel: 21 000 0000 · Seg-Sex: 8h-20h',
      }},
    ],
    theme: { palette: 'emerald', fonts: 'modern' },
  },

  // ─── Restaurante ───
  {
    id: 'restaurante',
    name: 'Restaurante',
    description: 'Para restaurantes, cafés, bares e serviços de catering',
    category: 'restauracao',
    icon: 'UtensilsCrossed',
    sections: [
      { type: 'navbar', variant: 'minimal', contentOverrides: { logo: 'Sabor & Alma', ctaText: 'Reservar Mesa' } },
      { type: 'hero', variant: 'full-image', contentOverrides: {
        title: 'Uma Experiência Gastronómica Inesquecível',
        subtitle: 'Ingredientes frescos, receitas de autor e um ambiente acolhedor no coração da cidade.',
        ctaText: 'Reservar Mesa',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'grid', contentOverrides: {
        title: 'O Nosso Menu',
        subtitle: 'Descubra os sabores que fazem os nossos clientes voltar sempre.',
        items: [
          { icon: 'Star', title: 'Entradas de Autor', description: 'Carpaccio de polvo, bruschetta de tomate seco e queijo de cabra, ceviche fresco do dia.' },
          { icon: 'Award', title: 'Pratos Principais', description: 'Lombo de bacalhau com broa, secretos de porco ibérico, risotto de gambas com limão.' },
          { icon: 'Heart', title: 'Sobremesas Artesanais', description: 'Mousse de chocolate 70%, panna cotta de frutos vermelhos, pudim do abade.' },
          { icon: 'Globe', title: 'Carta de Vinhos', description: 'Seleção curada com mais de 80 referências nacionais e internacionais.' },
        ],
      }},
      { type: 'testimonials', variant: 'simple', contentOverrides: {
        title: 'O Que Dizem os Nossos Clientes',
        items: [
          { quote: 'A melhor experiência gastronómica que tive em Lisboa. O risotto de gambas é divinal!', author: 'Mariana Costa', role: 'Crítica gastronómica' },
          { quote: 'Ambiente incrível, serviço impecável e a comida... simplesmente perfeita.', author: 'João Neves', role: 'Cliente habitual' },
        ],
      }},
      { type: 'contact', variant: 'simple', contentOverrides: {
        title: 'Faça a Sua Reserva',
        subtitle: 'Reserve a sua mesa e desfrute de uma experiência gastronómica única. Aceitamos reservas para eventos privados.',
        fields: [
          { label: 'Nome', type: 'text', required: true },
          { label: 'Email ou Telefone', type: 'text', required: true },
          { label: 'Data e nº de pessoas', type: 'text', required: true },
          { label: 'Pedidos especiais (alergias, celebrações, etc.)', type: 'textarea', required: false },
        ],
        buttonText: 'Solicitar Reserva',
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'Sabor & Alma',
        description: 'Rua Augusta, 45 · Lisboa · Tel: 21 123 4567 · Ter-Dom: 12h-23h',
      }},
    ],
    theme: { palette: 'rose', fonts: 'classic' },
  },

  // ─── Loja Online ───
  {
    id: 'loja-online',
    name: 'Loja Online',
    description: 'Perfeito para e-commerce, lojas e catálogos de produtos',
    category: 'ecommerce',
    icon: 'ShoppingBag',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'ModaVibe', ctaText: 'Ver Coleção' } },
      { type: 'hero', variant: 'split', contentOverrides: {
        title: 'Estilo Que Define Quem Você É',
        subtitle: 'Descubra a nova coleção com peças exclusivas, materiais sustentáveis e envio gratuito em todas as encomendas acima de 50€.',
        ctaText: 'Explorar Coleção',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Porquê Escolher a ModaVibe?',
        subtitle: 'Mais do que moda — uma experiência de compra excepcional.',
        items: [
          { icon: 'Zap', title: 'Envio em 24h', description: 'Encomendas processadas e enviadas no próprio dia para todo o país.' },
          { icon: 'Shield', title: 'Pagamento Seguro', description: 'Checkout protegido com encriptação SSL e múltiplos métodos de pagamento.' },
          { icon: 'Heart', title: 'Materiais Sustentáveis', description: 'Tecidos orgânicos e produção ética para um futuro mais verde.' },
          { icon: 'Award', title: 'Devolução Gratuita', description: '30 dias para devolver sem custos. Sem perguntas, sem complicações.' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Pacotes Especiais',
        subtitle: 'Poupe mais com os nossos bundles exclusivos.',
        plans: [
          { name: 'Essencial', price: '49', period: '', description: '3 peças selecionadas', features: ['1 T-shirt premium', '1 Camisa casual', '1 Acessório', 'Envio incluído'], ctaText: 'Comprar', ctaLink: '#', highlighted: false },
          { name: 'Premium', price: '89', period: '', description: '5 peças + oferta', features: ['2 T-shirts premium', '1 Calça', '1 Camisa', '1 Acessório oferta', 'Envio expresso grátis'], ctaText: 'Mais Popular', ctaLink: '#', highlighted: true },
          { name: 'VIP', price: '149', period: '', description: 'Caixa surpresa mensal', features: ['8 peças curadas', 'Estilista pessoal', 'Acesso antecipado', 'Descontos exclusivos', 'Envio prioritário'], ctaText: 'Subscrever', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'Clientes Satisfeitas',
        items: [
          { quote: 'A qualidade das peças superou todas as minhas expectativas. O tecido é incrível!', author: 'Beatriz Santos', role: 'Cliente VIP' },
          { quote: 'Encomendei na segunda, recebi na terça. Serviço impecável e embalagem lindíssima.', author: 'Catarina Lopes', role: 'Primeira compra' },
        ],
      }},
      { type: 'cta', variant: 'banner', contentOverrides: {
        title: '🎁 Primeira Compra? Ganhe 15% de Desconto',
        subtitle: 'Use o código BEMVINDO15 no checkout. Válido para a primeira encomenda.',
        buttonText: 'Comprar Agora',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'ModaVibe',
        description: 'Moda sustentável com estilo. Envio para todo o país.',
        links: [
          { label: 'Política de Devoluções', url: '#' },
          { label: 'Termos e Condições', url: '#' },
          { label: 'FAQ', url: '#' },
          { label: 'Contacto', url: '#' },
        ],
      }},
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },

  // ─── Curso Online ───
  {
    id: 'curso-online',
    name: 'Curso Online',
    description: 'Para cursos, workshops, coaching e formação profissional',
    category: 'educacao',
    icon: 'GraduationCap',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Academy Pro', ctaText: 'Inscrever-me' } },
      { type: 'hero', variant: 'gradient', contentOverrides: {
        title: 'Domine Marketing Digital em 8 Semanas',
        subtitle: 'Curso prático e intensivo com certificado reconhecido. Aprenda com profissionais que geram resultados reais todos os dias.',
        ctaText: 'Inscrever-me Agora — Vagas Limitadas',
        ctaLink: '#pricing',
      }},
      { type: 'features', variant: 'list', contentOverrides: {
        title: 'O Que Vai Aprender',
        subtitle: 'Um programa completo desenhado para resultados imediatos.',
        items: [
          { icon: 'Target', title: 'Estratégia de Conteúdo', description: 'Crie conteúdos que convertem: copywriting, storytelling e funis de venda.' },
          { icon: 'BarChart', title: 'Publicidade Paga', description: 'Facebook Ads, Google Ads e Instagram Ads — do zero ao ROI positivo.' },
          { icon: 'TrendingUp', title: 'SEO & Tráfego Orgânico', description: 'Posicione o seu site no topo do Google e atraia clientes sem pagar por clique.' },
          { icon: 'Zap', title: 'Automação & Email Marketing', description: 'Monte funis automáticos que vendem enquanto dorme.' },
        ],
      }},
      { type: 'pricing', variant: 'comparison', contentOverrides: {
        title: 'Escolha o Seu Plano',
        subtitle: 'Todos os planos incluem acesso vitalício ao conteúdo.',
        plans: [
          { name: 'Essencial', price: '197', period: '', description: 'Acesso completo ao curso', features: ['8 módulos em vídeo', 'Exercícios práticos', 'Certificado digital', 'Grupo de suporte'], ctaText: 'Inscrever-me', ctaLink: '#', highlighted: false },
          { name: 'Premium', price: '397', period: '', description: 'Curso + Mentoria em grupo', features: ['Tudo do Essencial', '4 sessões de mentoria ao vivo', 'Templates e ferramentas', 'Acesso à comunidade VIP', 'Bónus: Masterclass de vendas'], ctaText: 'Mais Popular', ctaLink: '#', highlighted: true },
          { name: 'VIP', price: '997', period: '', description: 'Mentoria individual', features: ['Tudo do Premium', '8 sessões individuais', 'Revisão da sua estratégia', 'Suporte por WhatsApp', 'Garantia de resultados'], ctaText: 'Candidatar-me', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'large-quote', contentOverrides: {
        title: 'Resultados Reais de Alunos Reais',
        items: [
          { quote: 'Em 3 meses após o curso, tripliquei o faturamento da minha loja online. O módulo de Facebook Ads mudou tudo.', author: 'Miguel Carvalho', role: 'Dono de e-commerce — faturamento 3x' },
          { quote: 'Saí do zero e hoje faço gestão de tráfego para 8 clientes. O investimento pagou-se no primeiro mês.', author: 'Laura Mendes', role: 'Gestora de tráfego freelancer' },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Dúvidas Frequentes',
        subtitle: '',
        items: [
          { question: 'Preciso de experiência prévia?', answer: 'Não! O curso foi desenhado para iniciantes. Começamos do zero e avançamos passo a passo.' },
          { question: 'Quanto tempo tenho acesso ao conteúdo?', answer: 'O acesso é vitalício. Pode rever as aulas quantas vezes quiser, ao seu ritmo.' },
          { question: 'Existe garantia?', answer: 'Sim! Oferecemos garantia de satisfação de 15 dias. Se não gostar, devolvemos 100% do valor.' },
          { question: 'As aulas são ao vivo ou gravadas?', answer: 'As aulas são gravadas para assistir no seu horário. As mentorias dos planos Premium e VIP são ao vivo.' },
        ],
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'Academy Pro',
        description: 'Formação de excelência em marketing digital. Resultados que transformam carreiras.',
      }},
    ],
    theme: { palette: 'violet', fonts: 'bold' },
  },

  // ─── Portfolio Criativo ───
  {
    id: 'portfolio-criativo',
    name: 'Portfolio Criativo',
    description: 'Para designers, fotógrafos, artistas e criativos',
    category: 'portfolio',
    icon: 'Palette',
    sections: [
      { type: 'navbar', variant: 'minimal', contentOverrides: { logo: 'Ana Studio' } },
      { type: 'hero', variant: 'minimal', contentOverrides: {
        title: 'Design Que Conta Histórias',
        subtitle: 'Sou a Ana — designer gráfica e diretora de arte com 8 anos de experiência. Transformo marcas em experiências visuais memoráveis.',
        ctaText: 'Ver Portfolio',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Serviços',
        subtitle: 'Do conceito à execução — design estratégico para marcas ambiciosas.',
        items: [
          { icon: 'Layers', title: 'Identidade Visual', description: 'Logótipos, paletas de cores, tipografia e manuais de marca completos.' },
          { icon: 'Globe', title: 'Web Design', description: 'Sites responsivos e interfaces que combinam estética com usabilidade.' },
          { icon: 'Star', title: 'Branding Completo', description: 'Estratégia de marca, posicionamento e materiais de comunicação.' },
        ],
      }},
      { type: 'testimonials', variant: 'large-quote', contentOverrides: {
        title: 'Clientes Felizes',
        items: [
          { quote: 'A Ana não faz apenas design bonito — ela entende o negócio e cria algo que realmente funciona. A nossa nova marca aumentou o reconhecimento em 200%.', author: 'Carlos Mendes', role: 'Fundador, BioFresh' },
          { quote: 'Profissionalismo, criatividade e atenção ao detalhe. Trabalhar com a Ana foi a melhor decisão para a nossa startup.', author: 'Teresa Vieira', role: 'CMO, TechPulse' },
        ],
      }},
      { type: 'contact', variant: 'simple', contentOverrides: {
        title: 'Vamos Criar Algo Incrível?',
        subtitle: 'Conte-me sobre o seu projeto e receba uma proposta personalizada em 48h.',
        fields: [
          { label: 'Nome', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Descreva o seu projeto', type: 'textarea', required: true },
        ],
        buttonText: 'Enviar Briefing',
      }},
      { type: 'footer', variant: 'minimal', contentOverrides: {
        companyName: 'Ana Studio',
        description: '© 2024 Ana Studio · Design & Branding · Lisboa, Portugal',
      }},
    ],
    theme: { palette: 'slate', fonts: 'bold' },
  },

  // ─── Imobiliária ───
  {
    id: 'imobiliaria',
    name: 'Imobiliária',
    description: 'Para imobiliárias, construtoras e agentes imobiliários',
    category: 'imobiliario',
    icon: 'Building',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Prime Imóveis', ctaText: 'Fale Connosco' } },
      { type: 'hero', variant: 'full-image', contentOverrides: {
        title: 'Encontre a Casa dos Seus Sonhos',
        subtitle: 'Mais de 500 imóveis disponíveis em Lisboa, Porto e Algarve. Acompanhamento personalizado em todo o processo.',
        ctaText: 'Ver Imóveis Disponíveis',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'bordered', contentOverrides: {
        title: 'Os Nossos Serviços',
        subtitle: 'Acompanhamento completo na compra, venda ou arrendamento do seu imóvel.',
        items: [
          { icon: 'Building', title: 'Compra & Venda', description: 'Avaliação profissional, marketing imobiliário e negociação especializada.' },
          { icon: 'Target', title: 'Arrendamento', description: 'Gestão completa de arrendamentos, desde a procura de inquilinos à manutenção.' },
          { icon: 'Globe', title: 'Investimento', description: 'Consultoria para investidores nacionais e internacionais com ROI comprovado.' },
          { icon: 'Shield', title: 'Assessoria Jurídica', description: 'Apoio legal em todas as fases — contratos, escrituras e documentação.' },
        ],
      }},
      { type: 'stats', contentOverrides: {
        title: 'O Nosso Track Record',
        subtitle: '',
        items: [
          { value: '1200', label: 'Imóveis vendidos', suffix: '+' },
          { value: '98', label: 'Clientes satisfeitos', suffix: '%' },
          { value: '20', label: 'Anos de experiência', suffix: '+' },
          { value: '45', label: 'Dias média de venda', suffix: '' },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'Histórias de Sucesso',
        items: [
          { quote: 'Venderam o nosso apartamento em apenas 3 semanas, acima do valor pedido. Serviço 5 estrelas!', author: 'Família Santos', role: 'Venda em Cascais' },
          { quote: 'Compramos a nossa primeira casa com o apoio incrível da equipa Prime. Trataram de tudo por nós.', author: 'André e Marta', role: 'Compra em Lisboa' },
        ],
      }},
      { type: 'contact', variant: 'split', contentOverrides: {
        title: 'Fale Com Um Consultor',
        subtitle: 'Deixe-nos os seus dados e um dos nossos consultores entrará em contacto em menos de 24 horas.',
        fields: [
          { label: 'Nome', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Estou interessado em...', type: 'text', required: false },
          { label: 'Mensagem', type: 'textarea', required: false },
        ],
        buttonText: 'Solicitar Contacto',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'Prime Imóveis',
        description: 'A sua imobiliária de confiança desde 2004. AMI 12345.',
        links: [
          { label: 'Imóveis à Venda', url: '#' },
          { label: 'Arrendamento', url: '#' },
          { label: 'Avaliação Gratuita', url: '#' },
          { label: 'Contactos', url: '#' },
        ],
      }},
    ],
    theme: { palette: 'blue', fonts: 'classic' },
  },

  // ─── Evento / Conferência ───
  {
    id: 'evento-conferencia',
    name: 'Evento / Conferência',
    description: 'Para webinars, conferências, meetups e lançamentos',
    category: 'evento',
    icon: 'Calendar',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Summit 2025', ctaText: 'Inscrever-me' } },
      { type: 'hero', variant: 'gradient', contentOverrides: {
        title: 'Digital Summit 2025 — O Futuro É Agora',
        subtitle: '15 e 16 de Março · Centro de Congressos de Lisboa · 30+ speakers · 2000+ participantes · Networking premium',
        ctaText: 'Garantir o Meu Lugar',
        ctaLink: '#pricing',
      }},
      { type: 'features', variant: 'grid', contentOverrides: {
        title: 'O Que Vai Encontrar',
        subtitle: 'Dois dias intensivos de conhecimento, networking e inspiração.',
        items: [
          { icon: 'Users', title: '30+ Speakers', description: 'CEOs, CTOs e especialistas de empresas como Google, Meta e Spotify.' },
          { icon: 'Zap', title: 'Workshops Práticos', description: '12 workshops hands-on com vagas limitadas para aplicar o que aprende.' },
          { icon: 'Globe', title: 'Networking Premium', description: 'Área VIP de networking com matchmaking inteligente entre participantes.' },
          { icon: 'Award', title: 'Startup Competition', description: 'Concurso de startups com prémio de 10.000€ e mentoria de 6 meses.' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Bilhetes',
        subtitle: 'Preços early bird até 15 de Janeiro.',
        plans: [
          { name: 'Standard', price: '149', period: '', description: 'Acesso geral', features: ['Acesso a todas as talks', 'Coffee breaks incluídos', 'Certificado de participação', 'Acesso à app do evento'], ctaText: 'Comprar', ctaLink: '#', highlighted: false },
          { name: 'Premium', price: '299', period: '', description: 'Acesso total', features: ['Tudo do Standard', 'Acesso a workshops', 'Almoço incluído (2 dias)', 'Lugar reservado nas talks', 'Kit exclusivo'], ctaText: 'Mais Popular', ctaLink: '#', highlighted: true },
          { name: 'VIP', price: '599', period: '', description: 'Experiência exclusiva', features: ['Tudo do Premium', 'Jantar com speakers', 'Área VIP networking', 'Gravações de todas as talks', 'Mentoria pós-evento'], ctaText: 'Reservar', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Informações Práticas',
        subtitle: '',
        items: [
          { question: 'Onde é o evento?', answer: 'Centro de Congressos de Lisboa, Praça das Indústrias. Fácil acesso por metro (estação Alcântara-Terra).' },
          { question: 'Os bilhetes são reembolsáveis?', answer: 'Sim, até 30 dias antes do evento. Após essa data, pode transferir o bilhete para outra pessoa sem custos.' },
          { question: 'Existe livestream?', answer: 'Sim! Os bilhetes Standard e Premium incluem acesso à transmissão ao vivo. As gravações ficam disponíveis por 30 dias.' },
        ],
      }},
      { type: 'cta', variant: 'floating', contentOverrides: {
        title: '⏰ Early Bird Termina em Breve',
        subtitle: 'Garanta o seu bilhete com até 40% de desconto. Restam poucas vagas para workshops.',
        buttonText: 'Inscrever-me Agora',
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'Digital Summit 2025',
        description: 'Um evento organizado por EventPro · info@digitalsummit.pt',
      }},
    ],
    theme: { palette: 'violet', fonts: 'modern' },
  },

  // ─── SaaS / App ───
  {
    id: 'saas-app',
    name: 'SaaS / App',
    description: 'Para software, aplicações, plataformas e produtos digitais',
    category: 'tecnologia',
    icon: 'Rocket',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'FlowMetrics', ctaText: 'Começar Grátis' } },
      { type: 'hero', variant: 'split', contentOverrides: {
        title: 'Analítica Inteligente Para Equipas Modernas',
        subtitle: 'Dashboards em tempo real, relatórios automáticos e insights acionáveis. Tome decisões melhores com dados, não com intuição.',
        ctaText: 'Começar Grátis — 14 Dias',
        ctaLink: '#pricing',
      }},
      { type: 'logobar', contentOverrides: {
        title: 'Utilizado por mais de 2.000 empresas',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Tudo o Que Precisa, Num Só Lugar',
        subtitle: 'Funcionalidades pensadas para simplificar o seu dia-a-dia.',
        items: [
          { icon: 'BarChart', title: 'Dashboards em Tempo Real', description: 'Visualize métricas-chave num painel personalizável e atualizado ao segundo.' },
          { icon: 'Zap', title: 'Relatórios Automáticos', description: 'Agende relatórios semanais ou mensais e receba-os diretamente no email.' },
          { icon: 'Lock', title: 'Segurança Enterprise', description: 'Encriptação AES-256, SSO, MFA e conformidade com RGPD incluída.' },
          { icon: 'Cpu', title: 'Integrações Nativas', description: 'Conecte-se a Slack, Google Analytics, HubSpot, Stripe e mais de 50 ferramentas.' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Planos Simples e Transparentes',
        subtitle: 'Sem contratos. Sem surpresas. Cancele quando quiser.',
        plans: [
          { name: 'Starter', price: '29', period: '/mês', description: 'Para equipas pequenas', features: ['Até 5 utilizadores', '10 dashboards', 'Relatórios semanais', 'Suporte por email', 'Integrações básicas'], ctaText: 'Começar Grátis', ctaLink: '#', highlighted: false },
          { name: 'Business', price: '79', period: '/mês', description: 'Para equipas em crescimento', features: ['Até 25 utilizadores', 'Dashboards ilimitados', 'Relatórios personalizados', 'Suporte prioritário', 'Todas as integrações', 'API acesso'], ctaText: 'Mais Popular', ctaLink: '#', highlighted: true },
          { name: 'Enterprise', price: '199', period: '/mês', description: 'Para grandes organizações', features: ['Utilizadores ilimitados', 'SSO & SAML', 'SLA 99.9%', 'Gestor de conta dedicado', 'Onboarding personalizado', 'Contratos customizados'], ctaText: 'Falar com Vendas', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'Porquê FlowMetrics?',
        items: [
          { quote: 'Substituímos 3 ferramentas pelo FlowMetrics. Poupamos 200€/mês e ganhamos em produtividade.', author: 'David Chen', role: 'CTO, ScaleUp.io' },
          { quote: 'Os relatórios automáticos poupam-nos 10 horas por semana. Melhor investimento que fizemos.', author: 'Sara Oliveira', role: 'Head of Growth, NovaBrand' },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        subtitle: '',
        items: [
          { question: 'Posso experimentar gratuitamente?', answer: 'Sim! Todos os planos incluem 14 dias de teste gratuito. Não é necessário cartão de crédito.' },
          { question: 'Os meus dados estão seguros?', answer: 'Absolutamente. Usamos encriptação de nível bancário, servidores na UE e cumprimos todos os requisitos do RGPD.' },
          { question: 'Posso migrar de outra ferramenta?', answer: 'Sim, oferecemos migração assistida gratuita para planos Business e Enterprise.' },
        ],
      }},
      { type: 'cta', variant: 'gradient', contentOverrides: {
        title: 'Comece Hoje — É Grátis',
        subtitle: 'Junte-se a mais de 2.000 empresas que já usam FlowMetrics para tomar melhores decisões.',
        buttonText: 'Criar Conta Gratuita',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'FlowMetrics',
        description: 'Analítica inteligente para equipas modernas.',
        links: [
          { label: 'Documentação', url: '#' },
          { label: 'API', url: '#' },
          { label: 'Status', url: '#' },
          { label: 'Blog', url: '#' },
          { label: 'Suporte', url: '#' },
        ],
      }},
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },

  // ─── Landing Page Simples ───
  {
    id: 'landing-simples',
    name: 'Landing Page Simples',
    description: 'Página de destino rápida e eficaz para campanhas e promoções',
    category: 'landing',
    icon: 'Zap',
    sections: [
      { type: 'hero', variant: 'centered', contentOverrides: {
        title: 'Duplique as Suas Vendas em 30 Dias',
        subtitle: 'Descubra o método comprovado que já ajudou mais de 1.000 empreendedores a escalar os seus negócios online. Acesso imediato e gratuito.',
        ctaText: 'Descarregar Guia Gratuito',
        ctaLink: '#',
      }},
      { type: 'features', variant: 'grid', contentOverrides: {
        title: 'O Que Vai Descobrir',
        subtitle: '',
        items: [
          { icon: 'Target', title: '3 Estratégias de Conversão', description: 'Técnicas testadas para transformar visitantes em clientes pagantes.' },
          { icon: 'TrendingUp', title: 'Funil de Vendas Automatizado', description: 'Template pronto a usar para montar o seu funil em menos de 1 hora.' },
          { icon: 'CheckCircle', title: 'Checklist de Otimização', description: '47 pontos de verificação para maximizar a taxa de conversão da sua página.' },
        ],
      }},
      { type: 'cta', variant: 'banner', contentOverrides: {
        title: '🔥 Oferta Limitada — Acesso 100% Gratuito',
        subtitle: 'Mais de 5.000 downloads. Junte-se aos empreendedores que já estão a aplicar estas estratégias.',
        buttonText: 'Quero o Meu Guia Gratuito',
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'GrowthLab',
        description: '© 2024 GrowthLab · Termos de Uso · Política de Privacidade',
      }},
    ],
    theme: { palette: 'slate', fonts: 'modern' },
  },

  // ─── Freelancer ───
  {
    id: 'freelancer',
    name: 'Freelancer',
    description: 'Para profissionais independentes, consultores e especialistas',
    category: 'freelancer',
    icon: 'User',
    sections: [
      { type: 'navbar', variant: 'minimal', contentOverrides: { logo: 'Tomás Dev' } },
      { type: 'hero', variant: 'minimal', contentOverrides: {
        title: 'Desenvolvimento Web Que Gera Resultados',
        subtitle: 'Olá! Sou o Tomás — desenvolvedor full-stack especializado em React, Node.js e aplicações escaláveis. Transformo ideias em produtos digitais.',
        ctaText: 'Ver Projetos',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'list', contentOverrides: {
        title: 'O Que Faço',
        subtitle: 'Soluções técnicas de ponta a ponta.',
        items: [
          { icon: 'Code', title: 'Desenvolvimento Web', description: 'Sites, landing pages e aplicações web com React, Next.js e TypeScript.' },
          { icon: 'Database', title: 'Backend & APIs', description: 'APIs REST e GraphQL, microsserviços e integrações com serviços de terceiros.' },
          { icon: 'Cloud', title: 'Deploy & DevOps', description: 'CI/CD, Docker, AWS e monitorização — o seu projeto online e estável.' },
        ],
      }},
      { type: 'testimonials', variant: 'simple', contentOverrides: {
        title: 'O Que Dizem Os Clientes',
        items: [
          { quote: 'O Tomás entregou o projeto antes do prazo e com qualidade excepcional. Já é o nosso developer de referência.', author: 'Marta Figueiredo', role: 'Product Manager, FinPay' },
          { quote: 'Profissional, comunicativo e com excelente domínio técnico. Recomendo sem hesitar.', author: 'Bruno Costa', role: 'CEO, AppVenture' },
        ],
      }},
      { type: 'contact', variant: 'simple', contentOverrides: {
        title: 'Vamos Trabalhar Juntos?',
        subtitle: 'Descreva o seu projeto e receba um orçamento detalhado em 24 horas.',
        fields: [
          { label: 'Nome', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Descreva o seu projeto', type: 'textarea', required: true },
        ],
        buttonText: 'Enviar Pedido',
      }},
      { type: 'footer', variant: 'minimal', contentOverrides: {
        companyName: 'Tomás Dev',
        description: '© 2024 Tomás Dev · Full-Stack Developer · Disponível para projetos remotos',
      }},
    ],
    theme: { palette: 'slate', fonts: 'classic' },
  },

  // ─── Institucional ───
  {
    id: 'institucional',
    name: 'Institucional',
    description: 'Para empresas, organizações, associações e entidades públicas',
    category: 'institucional',
    icon: 'Building2',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Grupo Horizonte', ctaText: 'Contacte-nos' } },
      { type: 'hero', variant: 'centered', contentOverrides: {
        title: 'Construímos o Futuro Com Responsabilidade',
        subtitle: 'Há mais de 30 anos a criar valor sustentável para a sociedade, colaboradores e parceiros. Liderança, inovação e compromisso.',
        ctaText: 'Conhecer a Nossa História',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'icon-left', contentOverrides: {
        title: 'As Nossas Áreas de Atuação',
        subtitle: 'Presentes em setores estratégicos com impacto real na economia.',
        items: [
          { icon: 'Building', title: 'Construção & Engenharia', description: 'Projetos de infraestrutura, edifícios residenciais e comerciais com os mais altos padrões de qualidade.' },
          { icon: 'Globe', title: 'Energia & Sustentabilidade', description: 'Soluções de energia renovável e projetos de eficiência energética para um futuro mais verde.' },
          { icon: 'Rocket', title: 'Inovação & Tecnologia', description: 'Investimento em startups e desenvolvimento de soluções tecnológicas para a indústria.' },
          { icon: 'Users', title: 'Responsabilidade Social', description: 'Programas de educação, saúde e desenvolvimento comunitário nas regiões onde operamos.' },
        ],
      }},
      { type: 'stats', contentOverrides: {
        title: 'O Grupo em Números',
        subtitle: '',
        items: [
          { value: '30', label: 'Anos de história', suffix: '+' },
          { value: '2500', label: 'Colaboradores', suffix: '+' },
          { value: '150', label: 'Milhões em projetos', prefix: '€', suffix: '' },
          { value: '12', label: 'Países com presença', suffix: '' },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'Parceiros e Reconhecimento',
        items: [
          { quote: 'O Grupo Horizonte é um parceiro de confiança absoluta. A qualidade e rigor nos seus projetos são exemplares.', author: 'Câmara Municipal de Lisboa', role: 'Parceiro institucional' },
          { quote: 'Uma empresa com visão de futuro e compromisso real com a sustentabilidade. Orgulhosos de colaborar.', author: 'Fundação Calouste Gulbenkian', role: 'Parceiro em projetos sociais' },
        ],
      }},
      { type: 'contact', variant: 'simple', contentOverrides: {
        title: 'Entre em Contacto',
        subtitle: 'Para informações, parcerias ou oportunidades de carreira.',
        buttonText: 'Enviar Mensagem',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'Grupo Horizonte',
        description: 'Liderança, inovação e responsabilidade desde 1994.',
        links: [
          { label: 'Sobre Nós', url: '#' },
          { label: 'Carreiras', url: '#' },
          { label: 'Sustentabilidade', url: '#' },
          { label: 'Imprensa', url: '#' },
          { label: 'Contactos', url: '#' },
        ],
      }},
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },

  // ─── Agência de Viagens ───
  {
    id: 'agencia-viagens',
    name: 'Agência de Viagens',
    description: 'Para agências de viagens, operadores turísticos e guias',
    category: 'viagens',
    icon: 'Globe',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Mundo Aberto', ctaText: 'Pedir Orçamento' } },
      { type: 'hero', variant: 'full-image', contentOverrides: {
        title: 'Descubra o Mundo Com Quem Conhece Cada Destino',
        subtitle: 'Viagens personalizadas, roteiros exclusivos e experiências autênticas em mais de 50 países. Desde 1998 a realizar sonhos.',
        ctaText: 'Explorar Destinos',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Destinos em Destaque',
        subtitle: 'Roteiros curados pelos nossos especialistas para cada estação.',
        items: [
          { icon: 'Globe', title: 'Maldivas — 7 noites', description: 'Resort 5★ com tudo incluído, snorkeling privado e pôr do sol no oceano Índico. Desde 1.890€/pessoa.' },
          { icon: 'Star', title: 'Japão — 12 dias', description: 'Tóquio, Quioto, Osaka e Hiroshima. Cultura milenar, gastronomia e natureza. Desde 2.490€.' },
          { icon: 'Heart', title: 'Islândia — 8 dias', description: 'Auroras boreais, gêiseres, cascatas e Blue Lagoon. Aventura no gelo. Desde 1.690€.' },
          { icon: 'Award', title: 'Peru — 10 dias', description: 'Machu Picchu, Vale Sagrado, Lago Titicaca e gastronomia peruana de classe mundial. Desde 1.990€.' },
        ],
      }},
      { type: 'stats', contentOverrides: {
        title: 'Porquê Viajar Connosco',
        subtitle: '',
        items: [
          { value: '25', label: 'Anos de experiência', suffix: '+' },
          { value: '50', label: 'Destinos disponíveis', suffix: '+' },
          { value: '15000', label: 'Viajantes felizes', suffix: '+' },
          { value: '99', label: 'Taxa de satisfação', suffix: '%' },
        ],
      }},
      { type: 'testimonials', variant: 'carousel', contentOverrides: {
        title: 'Histórias de Viagem',
        items: [
          { quote: 'A viagem ao Japão foi a melhor experiência da minha vida. Cada detalhe foi pensado ao pormenor!', author: 'Clara Ribeiro', role: 'Viagem ao Japão — Out 2024' },
          { quote: 'Organizaram a nossa lua de mel nas Maldivas e superou todas as expectativas. Perfeição absoluta.', author: 'Miguel & Sara', role: 'Lua de mel — Mar 2024' },
          { quote: 'Já viajei 4 vezes com a Mundo Aberto. Confio cegamente nas suas recomendações.', author: 'António Ferreira', role: 'Cliente desde 2019' },
        ],
      }},
      { type: 'contact', variant: 'split', contentOverrides: {
        title: 'Peça o Seu Roteiro Personalizado',
        subtitle: 'Diga-nos para onde quer ir e criamos a viagem perfeita à sua medida.',
        fields: [
          { label: 'Nome', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Destino pretendido e datas', type: 'text', required: true },
          { label: 'Número de viajantes e preferências', type: 'textarea', required: false },
        ],
        buttonText: 'Solicitar Orçamento',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'Mundo Aberto',
        description: 'Agência de viagens licenciada — RNAVT 1234. Membro APAVT.',
        links: [
          { label: 'Destinos', url: '#' },
          { label: 'Circuitos', url: '#' },
          { label: 'Lua de Mel', url: '#' },
          { label: 'Viagens em Grupo', url: '#' },
          { label: 'Contactos', url: '#' },
        ],
      }},
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },

  // ─── Pet Shop ───
  {
    id: 'pet-shop',
    name: 'Pet Shop',
    description: 'Para pet shops, clínicas veterinárias, dog walkers e serviços para animais',
    category: 'animais',
    icon: 'Heart',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Patinhas Felizes', ctaText: 'Marcar Banho' } },
      { type: 'hero', variant: 'split', contentOverrides: {
        title: 'Tudo Para o Bem-Estar do Seu Melhor Amigo 🐾',
        subtitle: 'Alimentação premium, grooming profissional, acessórios e veterinário. O seu pet merece o melhor — e nós garantimos.',
        ctaText: 'Ver Serviços',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Os Nossos Serviços',
        subtitle: 'Cuidamos do seu animal como se fosse nosso.',
        items: [
          { icon: 'Star', title: 'Banho & Tosquia', description: 'Grooming profissional com produtos hipoalergénicos. Banho, tosquia, corte de unhas e limpeza de ouvidos.' },
          { icon: 'Heart', title: 'Veterinário', description: 'Consultas, vacinação, desparasitação e check-ups. Equipa veterinária residente.' },
          { icon: 'ShoppingBag', title: 'Loja & Alimentação', description: 'Rações premium, snacks naturais, brinquedos, camas e acessórios das melhores marcas.' },
          { icon: 'Users', title: 'Hotel & Creche', description: 'Alojamento supervisionado 24h com passeios diários, socialização e mimos extra.' },
        ],
      }},
      { type: 'testimonials', variant: 'simple', contentOverrides: {
        title: 'O Que Dizem os Donos',
        items: [
          { quote: 'O meu Golden adora ir ao banho aqui! Volta sempre cheiroso e feliz. A equipa é fantástica com os animais.', author: 'Inês Sousa', role: 'Dona do Buddy' },
          { quote: 'Confio plenamente na equipa veterinária. Salvaram a vida da minha gata e cuidam dela com todo o carinho.', author: 'Paulo Marques', role: 'Dono da Mia' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Pacotes de Cuidados',
        subtitle: 'Poupe com os nossos planos mensais.',
        plans: [
          { name: 'Básico', price: '29', period: '/mês', description: 'Cuidados essenciais', features: ['1 banho por mês', 'Corte de unhas', 'Desconto 10% na loja', 'Check-up anual'], ctaText: 'Subscrever', ctaLink: '#', highlighted: false },
          { name: 'Premium', price: '59', period: '/mês', description: 'Cuidados completos', features: ['2 banhos por mês', 'Tosquia incluída', 'Desconto 20% na loja', 'Consulta veterinária trimestral', 'Desparasitação incluída'], ctaText: 'Mais Popular', ctaLink: '#', highlighted: true },
          { name: 'VIP', price: '99', period: '/mês', description: 'Tudo incluído', features: ['Banhos ilimitados', 'Creche 2x/semana', 'Veterinário ilimitado', 'Desconto 30% na loja', 'Transporte gratuito', 'Ração premium incluída'], ctaText: 'Subscrever', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'contact', variant: 'simple', contentOverrides: {
        title: 'Marque Uma Visita',
        subtitle: 'Visite-nos e conheça o espaço. O seu pet vai adorar!',
        fields: [
          { label: 'Seu nome', type: 'text', required: true },
          { label: 'Email ou telefone', type: 'text', required: true },
          { label: 'Nome e espécie do animal', type: 'text', required: true },
          { label: 'Serviço pretendido', type: 'textarea', required: false },
        ],
        buttonText: 'Marcar Visita',
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'Patinhas Felizes',
        description: 'Rua dos Animais, 88 · Lisboa · Tel: 21 456 7890 · Seg-Sáb: 9h-19h',
      }},
    ],
    theme: { palette: 'emerald', fonts: 'modern' },
  },

  // ─── Ginásio / Academia ───
  {
    id: 'ginasio',
    name: 'Ginásio / Academia',
    description: 'Para ginásios, estúdios de fitness, personal trainers e centros desportivos',
    category: 'fitness',
    icon: 'Zap',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Pulse Fitness', ctaText: 'Aula Experimental' } },
      { type: 'hero', variant: 'gradient', contentOverrides: {
        title: 'Supere os Seus Limites. Todos os Dias.',
        subtitle: 'Equipamento de última geração, mais de 40 aulas semanais e personal trainers certificados. A sua transformação começa aqui.',
        ctaText: 'Aula Experimental Gratuita',
        ctaLink: '#pricing',
      }},
      { type: 'features', variant: 'grid', contentOverrides: {
        title: 'As Nossas Modalidades',
        subtitle: 'De crossfit a yoga — temos a aula perfeita para si.',
        items: [
          { icon: 'Zap', title: 'CrossFit & HIIT', description: 'Treinos intensivos de 45min que queimam até 800 calorias. Para quem quer resultados rápidos.' },
          { icon: 'Heart', title: 'Yoga & Pilates', description: 'Flexibilidade, equilíbrio e paz interior. Aulas para todos os níveis, manhã e noite.' },
          { icon: 'TrendingUp', title: 'Musculação', description: 'Zona de peso livre e máquinas Technogym. Planos personalizados incluídos.' },
          { icon: 'Users', title: 'Aulas de Grupo', description: 'Spinning, Body Pump, Zumba, Box Fit e mais. 40+ aulas por semana.' },
        ],
      }},
      { type: 'stats', variant: 'cards', contentOverrides: {
        title: '',
        subtitle: '',
        items: [
          { value: '2000', label: 'Membros ativos', suffix: '+' },
          { value: '40', label: 'Aulas por semana', suffix: '+' },
          { value: '15', label: 'Personal trainers', suffix: '' },
          { value: '6', label: 'Horas aberto (6h-24h)', suffix: 'h-24h' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Planos de Subscrição',
        subtitle: 'Sem fidelização. Cancele quando quiser.',
        plans: [
          { name: 'Livre', price: '29', period: '/mês', description: 'Acesso à sala de musculação', features: ['Acesso musculação', 'Vestiários e cacifos', 'App de treino', 'Avaliação inicial'], ctaText: 'Inscrever-me', ctaLink: '#', highlighted: false },
          { name: 'Total', price: '49', period: '/mês', description: 'Musculação + aulas de grupo', features: ['Tudo do plano Livre', 'Todas as aulas de grupo', 'Zona de cardio premium', 'Plano nutricional básico', 'Toalha incluída'], ctaText: 'Mais Popular', ctaLink: '#', highlighted: true },
          { name: 'Elite', price: '89', period: '/mês', description: 'Experiência completa', features: ['Tudo do plano Total', '2 sessões PT/mês', 'Acesso spa e sauna', 'Plano nutricional avançado', 'Suplementação incluída', 'Estacionamento grátis'], ctaText: 'Inscrever-me', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'Transformações Reais',
        items: [
          { quote: 'Perdi 15kg em 6 meses com o apoio do meu PT e das aulas de CrossFit. Mudou a minha vida!', author: 'Ricardo Nunes', role: 'Membro há 8 meses' },
          { quote: 'O melhor ginásio em que já treinei. Equipamento top, aulas variadas e equipa motivadora.', author: 'Joana Pereira', role: 'Membro há 2 anos' },
        ],
      }},
      { type: 'cta', variant: 'banner', contentOverrides: {
        title: '💪 Primeira Aula Gratuita — Sem Compromisso',
        subtitle: 'Venha conhecer o espaço e experimente uma aula à sua escolha. Basta trazer roupa desportiva!',
        buttonText: 'Agendar Aula Experimental',
      }},
      { type: 'footer', variant: 'simple', contentOverrides: {
        companyName: 'Pulse Fitness',
        description: 'Av. da Liberdade, 200 · Lisboa · Aberto 6h-24h · Tel: 21 789 0123',
      }},
    ],
    theme: { palette: 'slate', fonts: 'bold' },
  },

  // ─── Advogado ───
  {
    id: 'advogado',
    name: 'Advogado',
    description: 'Para escritórios de advocacia, advogados e consultores jurídicos',
    category: 'juridico',
    icon: 'Shield',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Ferreira & Associados', ctaText: 'Consulta Inicial' } },
      { type: 'hero', variant: 'split', contentOverrides: {
        title: 'Defesa Jurídica Com Rigor e Dedicação',
        subtitle: 'Escritório de advocacia com 20 anos de experiência em direito empresarial, laboral e civil. A sua causa merece a melhor defesa.',
        ctaText: 'Agendar Consulta Inicial',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'icon-left', contentOverrides: {
        title: 'Áreas de Prática',
        subtitle: 'Conhecimento especializado nas áreas mais exigentes do direito.',
        items: [
          { icon: 'Shield', title: 'Direito Empresarial', description: 'Constituição de sociedades, contratos comerciais, fusões e aquisições, compliance corporativo.' },
          { icon: 'Users', title: 'Direito Laboral', description: 'Despedimentos, contratos de trabalho, negociação coletiva e contencioso laboral.' },
          { icon: 'Building', title: 'Direito Imobiliário', description: 'Compra e venda de imóveis, arrendamento, licenciamento e contencioso imobiliário.' },
          { icon: 'Lock', title: 'Proteção de Dados (RGPD)', description: 'Auditorias, implementação de políticas de privacidade e resposta a incidentes.' },
        ],
      }},
      { type: 'stats', contentOverrides: {
        title: 'A Nossa Experiência',
        subtitle: '',
        items: [
          { value: '20', label: 'Anos de advocacia', suffix: '+' },
          { value: '3000', label: 'Casos resolvidos', suffix: '+' },
          { value: '95', label: 'Taxa de sucesso', suffix: '%' },
          { value: '8', label: 'Advogados na equipa', suffix: '' },
        ],
      }},
      { type: 'testimonials', variant: 'minimal', contentOverrides: {
        title: 'Casos de Sucesso',
        items: [
          { quote: 'O Dr. Ferreira defendeu a nossa empresa num litígio complexo e obteve um resultado excecional. Competência e estratégia de alto nível.', author: 'Dr. Manuel Coelho', role: 'CEO, IndustrialTech' },
          { quote: 'Resolveram o meu caso laboral com total profissionalismo. Senti-me apoiada em todo o processo.', author: 'Carla Soares', role: 'Cliente — Direito Laboral' },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        subtitle: '',
        items: [
          { question: 'A primeira consulta é paga?', answer: 'A consulta inicial de avaliação do caso tem um custo de 50€+IVA, que é deduzido nos honorários caso avance com os nossos serviços.' },
          { question: 'Trabalham com apoio judiciário?', answer: 'Sim, aceitamos casos com apoio judiciário atribuído pela Segurança Social.' },
          { question: 'Em quanto tempo resolvem um caso?', answer: 'Depende da complexidade. Casos simples podem resolver-se em semanas. Litígios judiciais podem demorar meses. Na consulta inicial damos uma estimativa realista.' },
          { question: 'Fazem acompanhamento de empresas?', answer: 'Sim, oferecemos avenças mensais para acompanhamento jurídico contínuo de empresas a partir de 300€/mês.' },
        ],
      }},
      { type: 'contact', variant: 'card', contentOverrides: {
        title: 'Agende Uma Consulta',
        subtitle: 'Exponha o seu caso e entraremos em contacto no prazo de 24 horas úteis.',
        fields: [
          { label: 'Nome completo', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Área jurídica', type: 'text', required: false },
          { label: 'Descrição breve do caso', type: 'textarea', required: true },
        ],
        buttonText: 'Solicitar Consulta',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'Ferreira & Associados',
        description: 'Escritório de Advocacia · Cédula profissional OA nº 12345L',
        links: [
          { label: 'Áreas de Prática', url: '#' },
          { label: 'Equipa', url: '#' },
          { label: 'Política de Privacidade', url: '#' },
          { label: 'Contactos', url: '#' },
        ],
      }},
    ],
    theme: { palette: 'slate', fonts: 'classic' },
  },

  // ─── Fotógrafo de Casamentos ───
  {
    id: 'fotografo-casamentos',
    name: 'Fotógrafo de Casamentos',
    description: 'Para fotógrafos de casamentos, eventos e sessões fotográficas',
    category: 'fotografia',
    icon: 'Star',
    sections: [
      { type: 'navbar', variant: 'minimal', contentOverrides: { logo: 'Luz & Momento' } },
      { type: 'hero', variant: 'full-image', contentOverrides: {
        title: 'Cada Momento Merece Ser Eterno',
        subtitle: 'Fotografia de casamento artística e emocional. Captamos os detalhes, os olhares e os sorrisos que contam a vossa história de amor.',
        ctaText: 'Ver Portfolio',
        ctaLink: '#features',
      }},
      { type: 'features', variant: 'alternating', contentOverrides: {
        title: 'Os Nossos Serviços',
        subtitle: 'Do pedido de casamento ao after-party — estamos lá em cada momento.',
        items: [
          { icon: 'Heart', title: 'Casamentos', description: 'Cobertura fotográfica completa do vosso dia: preparativos, cerimónia, receção e festa. 8 a 12 horas de cobertura.' },
          { icon: 'Star', title: 'Sessão Pré-Wedding', description: 'Sessão fotográfica num local à vossa escolha para vos conhecermos e criarem memórias antes do grande dia.' },
          { icon: 'Award', title: 'Álbum Artístico', description: 'Álbum de capa dura italiano com 40 páginas, design personalizado e impressão de qualidade museu.' },
          { icon: 'Globe', title: 'Destination Wedding', description: 'Viajamos para qualquer destino. Já fotografámos casamentos na Toscânia, Santorini e Algarve.' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Pacotes',
        subtitle: 'Cada casamento é único. Personalizamos qualquer pacote às vossas necessidades.',
        plans: [
          { name: 'Essencial', price: '1.200', period: '', description: '6 horas de cobertura', features: ['1 fotógrafo', '300+ fotos editadas', 'Galeria online privada', 'Entrega em 6 semanas', 'Direitos de uso pessoal'], ctaText: 'Reservar', ctaLink: '#', highlighted: false },
          { name: 'Premium', price: '2.200', period: '', description: '10 horas de cobertura', features: ['2 fotógrafos', '600+ fotos editadas', 'Sessão pré-wedding incluída', 'Álbum 30 páginas', 'Galeria online + pen USB', 'Entrega em 4 semanas'], ctaText: 'Mais Pedido', ctaLink: '#', highlighted: true },
          { name: 'Luxo', price: '3.500', period: '', description: 'Cobertura total', features: ['2 fotógrafos + assistente', '1000+ fotos editadas', 'Sessão pré-wedding + trash the dress', 'Álbum 50 páginas italiano', 'Vídeo highlights 3min', 'Impressões fine art', 'Entrega em 3 semanas'], ctaText: 'Reservar', ctaLink: '#', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'large-quote', contentOverrides: {
        title: 'Histórias de Amor',
        items: [
          { quote: 'Não temos palavras para descrever como ficámos emocionados ao ver as fotos. Cada imagem conta um pedaço da nossa história. Obrigada por tornarem este dia ainda mais especial.', author: 'Ana & Pedro', role: 'Casamento em Sintra — Junho 2024' },
          { quote: 'O João e a equipa foram absolutamente incríveis. Discretos, profissionais e com um olhar artístico que nos deixou sem fôlego.', author: 'Rita & Marco', role: 'Casamento no Algarve — Setembro 2024' },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        subtitle: '',
        items: [
          { question: 'Com quanto tempo de antecedência devo reservar?', answer: 'Recomendamos 6 a 12 meses de antecedência, especialmente para casamentos na época alta (Maio-Outubro).' },
          { question: 'Fazem vídeo de casamento?', answer: 'O pacote Luxo inclui vídeo highlights. Para cobertura completa em vídeo, temos parceiros de confiança que podemos recomendar.' },
          { question: 'Viajam para fora de Portugal?', answer: 'Sim! Adoramos destination weddings. O deslocamento é cotado à parte, mas oferecemos condições especiais para destinos internacionais.' },
          { question: 'Qual é o processo de entrega?', answer: 'Após o casamento, recebem um preview de 30 fotos em 48h. A galeria completa é entregue no prazo indicado no pacote.' },
        ],
      }},
      { type: 'contact', variant: 'simple', contentOverrides: {
        title: 'Contem-nos a Vossa História',
        subtitle: 'Adoraríamos saber mais sobre o vosso casamento e como podemos captar os vossos momentos.',
        fields: [
          { label: 'Nomes do casal', type: 'text', required: true },
          { label: 'Email', type: 'email', required: true },
          { label: 'Data e local do casamento', type: 'text', required: true },
          { label: 'Contem-nos sobre o vosso casamento', type: 'textarea', required: false },
        ],
        buttonText: 'Enviar Mensagem',
      }},
      { type: 'footer', variant: 'minimal', contentOverrides: {
        companyName: 'Luz & Momento',
        description: '© 2024 Luz & Momento · Fotografia de Casamento Artística · Portugal & Destinos',
      }},
    ],
    theme: { palette: 'rose', fonts: 'classic' },
  },

  // ─── Clínica Dentária ───
  {
    id: 'clinica-dentaria',
    name: 'Clínica Dentária',
    description: 'Para clínicas dentárias, ortodontia e medicina dentária estética',
    category: 'dentista',
    icon: 'Heart',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'DentCare Clínica', ctaText: 'Marcar Consulta', ctaLink: '#contact' } },
      { type: 'hero', variant: 'split', contentOverrides: {
        title: 'O Seu Sorriso Merece o Melhor Cuidado',
        subtitle: 'Clínica dentária moderna com tecnologia de ponta. Tratamentos estéticos, ortodontia e implantologia com profissionais experientes.',
        ctaText: 'Marcar Consulta',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'Os Nossos Tratamentos',
        subtitle: 'Cuidados dentários completos para toda a família.',
        items: [
          { icon: 'Star', title: 'Estética Dentária', description: 'Branqueamento, facetas e design de sorriso personalizado.' },
          { icon: 'Shield', title: 'Implantologia', description: 'Implantes dentários de última geração com taxa de sucesso de 98%.' },
          { icon: 'Heart', title: 'Ortodontia Invisível', description: 'Alinhadores transparentes para corrigir o seu sorriso discretamente.' },
          { icon: 'CheckCircle', title: 'Higiene & Prevenção', description: 'Limpezas profissionais e programas de prevenção oral.' },
          { icon: 'Zap', title: 'Urgências Dentárias', description: 'Atendimento de urgência no próprio dia, sem tempo de espera.' },
          { icon: 'Users', title: 'Odontopediatria', description: 'Tratamentos especializados e ambiente acolhedor para crianças.' },
        ],
      }},
      { type: 'stats', variant: 'cards', contentOverrides: {
        title: 'Porquê Escolher a DentCare',
        subtitle: 'Resultados que inspiram confiança.',
        items: [
          { value: '12000', label: 'Sorrisos transformados', suffix: '+' },
          { value: '20', label: 'Anos de experiência', suffix: '+' },
          { value: '98', label: 'Taxa de sucesso em implantes', suffix: '%' },
          { value: '4.9', label: 'Avaliação Google', suffix: '★' },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'Sorrisos Que Falam Por Si',
        items: [
          { quote: 'Tinha medo de ir ao dentista, mas a equipa da DentCare fez-me sentir completamente à vontade. O resultado ficou incrível!', author: 'Sofia Mendes', role: 'Paciente de Estética Dentária' },
          { quote: 'Os meus implantes ficaram perfeitos. Voltei a comer e sorrir com total confiança. Recomendo a 100%.', author: 'Carlos Ferreira', role: 'Paciente de Implantologia' },
          { quote: 'Os meus filhos adoram ir à DentCare. A equipa de pediatria é fantástica e muito paciente.', author: 'Ana Rodrigues', role: 'Mãe de 2 pacientes' },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        subtitle: 'Tire as suas dúvidas sobre os nossos tratamentos.',
        items: [
          { question: 'Aceitam seguros de saúde?', answer: 'Sim, trabalhamos com as principais seguradoras e subsistemas de saúde em Portugal.' },
          { question: 'O branqueamento dentário é seguro?', answer: 'Absolutamente. Utilizamos técnicas aprovadas e supervisionadas por médicos dentistas especializados.' },
          { question: 'Quanto tempo dura um tratamento de ortodontia invisível?', answer: 'Depende do caso, mas a maioria dos tratamentos demora entre 6 a 18 meses.' },
          { question: 'Fazem atendimento de urgência?', answer: 'Sim, reservamos horários diariamente para urgências. Ligue-nos e será atendido no próprio dia.' },
        ],
      }},
      { type: 'contact', variant: 'split', contentOverrides: {
        title: 'Marque a Sua Consulta',
        subtitle: 'Primeira consulta de avaliação gratuita. Estamos prontos para cuidar do seu sorriso.',
        buttonText: 'Marcar Consulta',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'DentCare Clínica',
        description: 'Clínica dentária de referência com 20 anos de experiência. Estética, implantologia e ortodontia.',
      }},
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },

  // ─── Barbeiro / Cabeleireiro ───
  {
    id: 'barbeiro-cabeleireiro',
    name: 'Barbeiro / Cabeleireiro',
    description: 'Para barbearias, salões de beleza e cabeleireiros',
    category: 'beleza',
    icon: 'Star',
    sections: [
      { type: 'navbar', variant: 'minimal', contentOverrides: { logo: 'BLADE & Co.', ctaText: 'Reservar', ctaLink: '#contact' } },
      { type: 'hero', variant: 'full-image', contentOverrides: {
        title: 'Estilo Que Define Quem Você É',
        subtitle: 'Barbearia premium com ambiente exclusivo. Cortes clássicos e modernos, barbas esculpidas e tratamentos capilares.',
        ctaText: 'Reservar Horário',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'icon-left', contentOverrides: {
        title: 'Os Nossos Serviços',
        subtitle: 'Cada detalhe pensado para a sua experiência.',
        items: [
          { icon: 'Star', title: 'Corte Clássico', description: 'Cortes tradicionais executados com maestria e atenção ao detalhe.' },
          { icon: 'Zap', title: 'Barba Completa', description: 'Aparar, esculpir e hidratar — a barba perfeita em cada visita.' },
          { icon: 'Award', title: 'Coloração & Mechas', description: 'Técnicas modernas de cor para um visual único e personalizado.' },
          { icon: 'Heart', title: 'Tratamento Capilar', description: 'Hidratação profunda, queratina e tratamentos antiqueda.' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Tabela de Preços',
        subtitle: 'Qualidade premium a preços acessíveis.',
        plans: [
          { name: 'Essencial', price: '15', period: '', description: 'O básico com qualidade.', features: ['Corte de cabelo', 'Lavagem', 'Finalização'], ctaText: 'Reservar', ctaLink: '#contact', highlighted: false },
          { name: 'Completo', price: '25', period: '', description: 'O mais popular.', features: ['Corte de cabelo', 'Barba completa', 'Lavagem premium', 'Toalha quente'], ctaText: 'Reservar', ctaLink: '#contact', highlighted: true },
          { name: 'Premium', price: '40', period: '', description: 'A experiência total.', features: ['Corte personalizado', 'Barba esculpida', 'Tratamento capilar', 'Massagem relaxante', 'Bebida à escolha'], ctaText: 'Reservar', ctaLink: '#contact', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'simple', contentOverrides: {
        title: 'O Que Dizem Os Nossos Clientes',
        items: [
          { quote: 'Melhor barbearia da cidade. O ambiente é incrível e o atendimento é sempre de primeira.', author: 'Miguel Torres', role: 'Cliente regular há 3 anos' },
          { quote: 'Nunca mais fui a outro sítio. O meu corte fica sempre impecável.', author: 'Rui Martins', role: 'Cliente desde 2021' },
        ],
      }},
      { type: 'contact', variant: 'minimal', contentOverrides: {
        title: 'Reserve o Seu Horário',
        subtitle: 'Agende por telefone, WhatsApp ou preencha o formulário abaixo.',
        buttonText: 'Enviar Pedido',
      }},
      { type: 'footer', variant: 'minimal', contentOverrides: {
        companyName: 'BLADE & Co.',
        description: '© 2024 BLADE & Co. · Barbearia Premium · Aberto de Terça a Sábado, 10h-20h',
      }},
    ],
    theme: { palette: 'slate', fonts: 'bold' },
  },

  // ─── Espaço Coworking ───
  {
    id: 'espaco-coworking',
    name: 'Espaço Coworking',
    description: 'Para espaços de coworking, escritórios partilhados e hubs de inovação',
    category: 'coworking',
    icon: 'Layers',
    sections: [
      { type: 'navbar', variant: 'centered', contentOverrides: { logo: 'HUB360', ctaText: 'Visita Gratuita', ctaLink: '#contact' } },
      { type: 'hero', variant: 'gradient', contentOverrides: {
        title: 'O Seu Espaço de Trabalho Ideal',
        subtitle: 'Escritórios flexíveis, salas de reunião e comunidade inspiradora no coração da cidade. Internet ultrarrápida e café ilimitado incluído.',
        ctaText: 'Agendar Visita Gratuita',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'grid', contentOverrides: {
        title: 'Tudo o Que Precisa Para Trabalhar',
        subtitle: 'Infraestrutura completa para profissionais e equipas.',
        items: [
          { icon: 'Zap', title: 'Internet Fibra 1Gbps', description: 'Conexão ultrarrápida e redundante para trabalhar sem interrupções.' },
          { icon: 'Lock', title: 'Acesso 24/7', description: 'Entre e saia quando quiser com cartão de acesso pessoal.' },
          { icon: 'Users', title: 'Comunidade Ativa', description: 'Networking, eventos e workshops mensais com empreendedores.' },
          { icon: 'Globe', title: 'Salas de Reunião', description: 'Salas equipadas com ecrã, câmara e som para reuniões presenciais ou remotas.' },
          { icon: 'Coffee', title: 'Café & Snacks', description: 'Café de especialidade, chá e snacks saudáveis sempre disponíveis.' },
          { icon: 'MapPin', title: 'Localização Central', description: 'A 5 minutos do metro, com estacionamento e bicicletas partilhadas.' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Planos Flexíveis',
        subtitle: 'Sem fidelização. Mude ou cancele a qualquer momento.',
        plans: [
          { name: 'Hot Desk', price: '99', period: '/mês', description: 'Secretária partilhada.', features: ['Acesso em horário útil', 'Internet fibra', 'Café incluído', '2h sala reunião/mês', 'Comunidade & eventos'], ctaText: 'Começar', ctaLink: '#contact', highlighted: false },
          { name: 'Dedicated Desk', price: '199', period: '/mês', description: 'A sua secretária fixa.', features: ['Secretária dedicada', 'Acesso 24/7', 'Armário pessoal', '5h sala reunião/mês', 'Endereço fiscal', 'Impressora ilimitada'], ctaText: 'Começar', ctaLink: '#contact', highlighted: true },
          { name: 'Escritório Privado', price: '499', period: '/mês', description: 'Para equipas de 2-6.', features: ['Sala privada', 'Acesso 24/7', 'Salas reunião ilimitadas', 'Endereço fiscal', 'Personalização do espaço', 'Apoio administrativo'], ctaText: 'Contactar', ctaLink: '#contact', highlighted: false },
        ],
      }},
      { type: 'stats', variant: 'inline', contentOverrides: {
        title: 'A Nossa Comunidade em Números',
        items: [
          { value: '150', label: 'Membros ativos', suffix: '+' },
          { value: '40', label: 'Empresas residentes', suffix: '+' },
          { value: '200', label: 'Eventos realizados', suffix: '+' },
          { value: '98', label: 'Taxa de ocupação', suffix: '%' },
        ],
      }},
      { type: 'testimonials', variant: 'cards', contentOverrides: {
        title: 'O Que Dizem Os Nossos Membros',
        items: [
          { quote: 'Mudei para o HUB360 há um ano e a minha produtividade disparou. A comunidade é fantástica.', author: 'Inês Cardoso', role: 'Designer Freelancer' },
          { quote: 'O melhor investimento que fiz para a minha startup. O networking aqui é incrível.', author: 'Pedro Almeida', role: 'CEO, TechFlow' },
        ],
      }},
      { type: 'contact', variant: 'split', contentOverrides: {
        title: 'Agende Uma Visita',
        subtitle: 'Venha conhecer o espaço e experimente um dia grátis.',
        buttonText: 'Agendar Visita',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'HUB360',
        description: 'Espaço de coworking premium no centro da cidade. Comunidade, inovação e produtividade.',
      }},
    ],
    theme: { palette: 'violet', fonts: 'modern' },
  },

  // ─── Startup Tech ───
  {
    id: 'startup-tech',
    name: 'Startup Tech',
    description: 'Para startups tecnológicas, apps SaaS e produtos digitais',
    category: 'tecnologia',
    icon: 'Rocket',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'NovaTech', ctaText: 'Começar Grátis', ctaLink: '#pricing' } },
      { type: 'hero', variant: 'gradient', contentOverrides: {
        title: 'Automatize. Escale. Domine.',
        subtitle: 'A plataforma all-in-one que transforma a forma como a sua equipa trabalha. Menos ferramentas, mais resultados.',
        ctaText: 'Começar Grátis — 14 dias',
        ctaLink: '#pricing',
      }},
      { type: 'logobar', variant: 'scroll', contentOverrides: {
        title: 'Empresas que confiam na NovaTech',
        logos: [
          { name: 'TechCorp', imageUrl: '' },
          { name: 'ScaleUp', imageUrl: '' },
          { name: 'InnovatePT', imageUrl: '' },
          { name: 'DigiFlow', imageUrl: '' },
          { name: 'CloudFirst', imageUrl: '' },
        ],
      }},
      { type: 'features', variant: 'alternating', contentOverrides: {
        title: 'Tudo Numa Só Plataforma',
        subtitle: 'Simplifique o seu stack tecnológico.',
        items: [
          { icon: 'Zap', title: 'Automação Inteligente', description: 'Workflows automáticos que eliminam tarefas repetitivas e poupam horas por semana.' },
          { icon: 'BarChart', title: 'Analytics em Tempo Real', description: 'Dashboards interativos com métricas que importam para tomar decisões rápidas.' },
          { icon: 'Lock', title: 'Segurança Enterprise', description: 'Encriptação end-to-end, SSO e conformidade RGPD de origem.' },
          { icon: 'Globe', title: 'API & Integrações', description: 'Conecte com mais de 200 ferramentas via API REST e webhooks.' },
        ],
      }},
      { type: 'stats', variant: 'gradient', contentOverrides: {
        title: 'Resultados Comprovados',
        items: [
          { value: '10K', label: 'Utilizadores ativos', suffix: '+' },
          { value: '99.9', label: 'Uptime garantido', suffix: '%' },
          { value: '3x', label: 'Aumento de produtividade', suffix: '' },
          { value: '50', label: 'Países', suffix: '+' },
        ],
      }},
      { type: 'pricing', variant: 'cards', contentOverrides: {
        title: 'Planos Simples e Transparentes',
        subtitle: 'Comece grátis, escale quando precisar.',
        plans: [
          { name: 'Starter', price: '0', period: '/mês', description: 'Para experimentar.', features: ['Até 3 utilizadores', '1.000 automações/mês', 'Dashboards básicos', 'Suporte por email'], ctaText: 'Começar Grátis', ctaLink: '#', highlighted: false },
          { name: 'Pro', price: '29', period: '/utilizador/mês', description: 'Para equipas em crescimento.', features: ['Utilizadores ilimitados', 'Automações ilimitadas', 'Analytics avançado', 'Integrações premium', 'Suporte prioritário'], ctaText: 'Começar Trial', ctaLink: '#', highlighted: true },
          { name: 'Enterprise', price: 'Custom', period: '', description: 'Para grandes organizações.', features: ['Tudo do Pro', 'SSO & SAML', 'SLA dedicado', 'Account manager', 'Implementação assistida'], ctaText: 'Falar com Vendas', ctaLink: '#contact', highlighted: false },
        ],
      }},
      { type: 'testimonials', variant: 'large-quote', contentOverrides: {
        title: 'O Que Dizem Os Nossos Clientes',
        items: [
          { quote: 'A NovaTech substituiu 5 ferramentas diferentes na nossa stack. Poupamos tempo e dinheiro todos os meses.', author: 'Mariana Costa', role: 'CTO, ScaleUp Labs' },
          { quote: 'O onboarding foi incrivelmente rápido. Em menos de uma hora já tínhamos os workflows a funcionar.', author: 'Tiago Oliveira', role: 'Head of Ops, DigiFlow' },
        ],
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        items: [
          { question: 'Posso experimentar antes de pagar?', answer: 'Sim! O plano Starter é gratuito para sempre e o Pro tem 14 dias de trial sem cartão de crédito.' },
          { question: 'Os meus dados estão seguros?', answer: 'Absolutamente. Utilizamos encriptação AES-256, servidores na UE e somos totalmente compatíveis com o RGPD.' },
          { question: 'Quanto tempo demora a implementação?', answer: 'A maioria das equipas está operacional em menos de 1 hora. Para planos Enterprise, oferecemos implementação assistida.' },
          { question: 'Posso cancelar a qualquer momento?', answer: 'Sim, sem fidelização nem taxas de cancelamento. Os seus dados ficam disponíveis para exportação durante 30 dias.' },
        ],
      }},
      { type: 'cta', variant: 'gradient', contentOverrides: {
        title: 'Pronto Para Transformar a Sua Equipa?',
        subtitle: 'Junte-se a mais de 10.000 profissionais que já automatizaram o seu trabalho.',
        buttonText: 'Começar Grátis Agora',
        buttonLink: '#pricing',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'NovaTech',
        description: 'A plataforma all-in-one para equipas produtivas. Made in Portugal 🇵🇹',
      }},
    ],
    theme: { palette: 'blue', fonts: 'modern' },
  },

  // ─── ONG / Associação ───
  {
    id: 'ong-associacao',
    name: 'ONG / Associação',
    description: 'Para organizações sem fins lucrativos, associações e projetos sociais',
    category: 'ong',
    icon: 'Heart',
    sections: [
      { type: 'navbar', variant: 'simple', contentOverrides: { logo: 'Mãos Unidas', ctaText: 'Doar Agora', ctaLink: '#contact' } },
      { type: 'hero', variant: 'centered', contentOverrides: {
        title: 'Juntos Podemos Mudar Vidas',
        subtitle: 'Há 10 anos a construir um futuro melhor para comunidades vulneráveis. Cada gesto conta, cada doação transforma.',
        ctaText: 'Fazer Uma Doação',
        ctaLink: '#contact',
      }},
      { type: 'features', variant: 'cards', contentOverrides: {
        title: 'As Nossas Causas',
        subtitle: 'Áreas de atuação onde o seu contributo faz a diferença.',
        items: [
          { icon: 'Heart', title: 'Apoio Alimentar', description: 'Distribuímos mais de 50.000 refeições por ano a famílias carenciadas.' },
          { icon: 'Users', title: 'Educação Inclusiva', description: 'Programas de literacia e formação profissional para jovens em risco.' },
          { icon: 'Globe', title: 'Ambiente & Sustentabilidade', description: 'Projetos de reflorestação e limpeza de ecossistemas costeiros.' },
          { icon: 'Shield', title: 'Proteção de Menores', description: 'Acolhimento temporário e acompanhamento psicológico para crianças.' },
        ],
      }},
      { type: 'stats', variant: 'centered', contentOverrides: {
        title: 'O Nosso Impacto',
        subtitle: 'Cada número representa uma vida transformada.',
        items: [
          { value: '50000', label: 'Refeições distribuídas', suffix: '+' },
          { value: '2000', label: 'Famílias apoiadas', suffix: '+' },
          { value: '500', label: 'Voluntários ativos', suffix: '+' },
          { value: '10', label: 'Anos de missão', suffix: '' },
        ],
      }},
      { type: 'testimonials', variant: 'large-quote', contentOverrides: {
        title: 'Histórias de Impacto',
        items: [
          { quote: 'Graças ao programa de formação da Mãos Unidas, consegui o meu primeiro emprego. Hoje posso dar uma vida digna aos meus filhos.', author: 'Maria João', role: 'Beneficiária do programa de formação' },
          { quote: 'Ser voluntário aqui mudou a minha perspetiva de vida. Ver o impacto direto do nosso trabalho é indescritível.', author: 'André Santos', role: 'Voluntário há 4 anos' },
        ],
      }},
      { type: 'cta', variant: 'banner', contentOverrides: {
        title: 'O Seu Contributo Faz a Diferença',
        subtitle: 'Com apenas 1€ por dia pode alimentar uma família durante um mês. Junte-se a nós.',
        buttonText: 'Quero Ajudar',
        buttonLink: '#contact',
      }},
      { type: 'faq', variant: 'accordion', contentOverrides: {
        title: 'Perguntas Frequentes',
        items: [
          { question: 'Como posso fazer uma doação?', answer: 'Pode doar online, por transferência bancária ou presencialmente na nossa sede. Todas as doações são dedutíveis em IRS.' },
          { question: 'Posso ser voluntário?', answer: 'Sim! Temos programas de voluntariado regulares e pontuais. Preencha o formulário de contacto para saber mais.' },
          { question: 'Como é utilizado o dinheiro das doações?', answer: '85% vai diretamente para os programas. 10% para operações e 5% para captação de fundos. Publicamos relatórios anuais de transparência.' },
          { question: 'A associação é reconhecida oficialmente?', answer: 'Sim, somos uma IPSS registada com estatuto de utilidade pública. As doações são dedutíveis em sede de IRS até 140%.' },
        ],
      }},
      { type: 'contact', variant: 'card', contentOverrides: {
        title: 'Entre em Contacto',
        subtitle: 'Quer ajudar, ser voluntário ou saber mais? Fale connosco.',
        buttonText: 'Enviar Mensagem',
      }},
      { type: 'footer', variant: 'columns', contentOverrides: {
        companyName: 'Mãos Unidas',
        description: 'IPSS — Instituição Particular de Solidariedade Social. Juntos por um futuro melhor.',
      }},
    ],
    theme: { palette: 'emerald', fonts: 'classic' },
  },
];
