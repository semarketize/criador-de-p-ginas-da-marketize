import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCreatePage } from '@/hooks/usePages';
import { createDefaultSection, Section, PageTheme } from '@/types/editor';
import { supabase } from '@/integrations/supabase/client';
import { nanoid } from 'nanoid';
import { Bot, LayoutTemplate, Hammer, ArrowLeft, Loader2, Sparkles, ChevronRight, Building2, Users, MessageSquare, LayoutGrid, Target, Search, Diamond, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { PAGE_TEMPLATES, TEMPLATE_CATEGORIES, TemplateCategory, PageTemplate } from '@/data/pageTemplates';
import { PageTemplatePreview } from './PageTemplatePreview';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AI_STEPS = [
  'A analisar o seu negócio...',
  'A construir a estratégia de comunicação...',
  'A gerar copy persuasiva...',
  'A escolher as melhores secções...',
  'A montar a sua página...',
];

const BUSINESS_TYPES = [
  { value: 'servicos', label: 'Serviços Profissionais', desc: 'Consultoria, advocacia, contabilidade...' },
  { value: 'saude', label: 'Saúde & Bem-estar', desc: 'Clínicas, dentistas, terapeutas...' },
  { value: 'tecnologia', label: 'Tecnologia & SaaS', desc: 'Software, apps, plataformas...' },
  { value: 'comercio', label: 'Comércio & Loja', desc: 'Lojas físicas, e-commerce...' },
  { value: 'restauracao', label: 'Restauração & Alimentação', desc: 'Restaurantes, cafés, catering...' },
  { value: 'educacao', label: 'Educação & Formação', desc: 'Cursos, workshops, coaching...' },
  { value: 'imobiliario', label: 'Imobiliário', desc: 'Imobiliárias, construtoras...' },
  { value: 'outro', label: 'Outro', desc: 'Outro tipo de negócio' },
];

const AUDIENCES = [
  { value: 'b2c', label: 'Consumidores (B2C)', desc: 'Pessoas individuais' },
  { value: 'b2b', label: 'Empresas (B2B)', desc: 'Outras empresas' },
  { value: 'ambos', label: 'Ambos', desc: 'B2B e B2C' },
];

const TONES = [
  { value: 'profissional', label: 'Profissional', emoji: '💼' },
  { value: 'amigavel', label: 'Amigável', emoji: '😊' },
  { value: 'luxo', label: 'Premium / Luxo', emoji: '✨' },
  { value: 'descontraido', label: 'Descontraído', emoji: '🎯' },
  { value: 'tecnico', label: 'Técnico', emoji: '⚙️' },
  { value: 'inspirador', label: 'Inspirador', emoji: '🚀' },
];

const SECTION_COUNTS = [
  { value: '4', label: '4 secções', desc: 'Página simples e direta' },
  { value: '6', label: '6 secções', desc: 'Página completa (recomendado)' },
  { value: '8', label: '8 secções', desc: 'Página detalhada e extensa' },
];

const PAGE_GOALS = [
  { value: 'leads', label: 'Gerar leads', emoji: '📋' },
  { value: 'vendas', label: 'Vender produto/serviço', emoji: '💰' },
  { value: 'consultas', label: 'Marcar consultas', emoji: '📅' },
  { value: 'notoriedade', label: 'Aumentar notoriedade', emoji: '📢' },
  { value: 'emails', label: 'Captar emails', emoji: '✉️' },
  { value: 'informar', label: 'Informar / Educar', emoji: '📖' },
];

type Step = 'choose' | 'ai' | 'template' | 'blank';
type AIWizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

const TOTAL_WIZARD_STEPS = 10;

export function NewPageDialog({ open, onOpenChange }: Props) {
  const [step, setStep] = useState<Step>('choose');
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory>('todos');
  
  // AI Wizard state
  const [wizardStep, setWizardStep] = useState<AIWizardStep>(1);
  const [businessType, setBusinessType] = useState('');
  const [businessDetails, setBusinessDetails] = useState('');
  const [audience, setAudience] = useState('');
  const [valueProposition, setValueProposition] = useState('');
  const [pageGoals, setPageGoals] = useState<string[]>([]);
  const [keywords, setKeywords] = useState('');
  const [competitors, setCompetitors] = useState('');
  const [referenceUrls, setReferenceUrls] = useState('');
  const [visualStyle, setVisualStyle] = useState('');
  const [tone, setTone] = useState('');
  const [sectionCount, setSectionCount] = useState('6');
  
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiStep, setAiStep] = useState(0);
  const createPage = useCreatePage();
  const navigate = useNavigate();

  const reset = () => {
    setStep('choose');
    setTitle('');
    setSelectedCategory('todos');
    setWizardStep(1);
    setBusinessType('');
    setBusinessDetails('');
    setAudience('');
    setValueProposition('');
    setPageGoals([]);
    setKeywords('');
    setCompetitors('');
    setReferenceUrls('');
    setVisualStyle('');
    setTone('');
    setSectionCount('6');
    setAiGenerating(false);
    setAiStep(0);
  };

  const handleClose = (val: boolean) => {
    if (aiGenerating) return;
    if (!val) reset();
    onOpenChange(val);
  };

  const handleCreateBlank = async () => {
    const heroSection = createDefaultSection('hero', nanoid(8));
    const result = await createPage.mutateAsync({
      title: title || 'Página sem título',
      content: [heroSection],
    });
    handleClose(false);
    navigate(`/editor/${result.id}`);
  };

  const handleCreateFromTemplate = async (template: PageTemplate) => {
    const sections: Section[] = template.sections.map((s) => {
      const section = createDefaultSection(s.type, nanoid(8), s.variant);
      if (s.contentOverrides) {
        section.content = { ...section.content, ...s.contentOverrides };
      }
      return section;
    });
    const result = await createPage.mutateAsync({
      title: title || template.name,
      content: sections,
      theme: template.theme,
    });
    handleClose(false);
    navigate(`/editor/${result.id}`);
  };

  const togglePageGoal = (goal: string) => {
    setPageGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const buildPrompt = () => {
    const typeLabel = BUSINESS_TYPES.find(t => t.value === businessType)?.label || businessType;
    const audienceLabel = AUDIENCES.find(a => a.value === audience)?.label || audience;
    const toneLabel = TONES.find(t => t.value === tone)?.label || tone;
    const goalsLabels = pageGoals.map(g => PAGE_GOALS.find(pg => pg.value === g)?.label || g).join(', ');

    let prompt = `Tipo de negócio: ${typeLabel}.
Detalhes: ${businessDetails}.
Público-alvo: ${audienceLabel}.`;

    if (valueProposition.trim()) {
      prompt += `\nProposta de valor / diferenciadores: ${valueProposition}.`;
    }
    if (pageGoals.length > 0) {
      prompt += `\nObjetivo(s) da página: ${goalsLabels}.`;
    }
    if (keywords.trim()) {
      prompt += `\nPalavras-chave SEO: ${keywords}.`;
    }
    if (competitors.trim()) {
      prompt += `\nConcorrentes de referência: ${competitors}.`;
    }

    if (referenceUrls.trim()) {
      prompt += `\nReferências visuais (URLs): ${referenceUrls}.`;
    }
    if (visualStyle.trim()) {
      prompt += `\nEstilo visual desejado: ${visualStyle}.`;
    }

    prompt += `\nTom de comunicação: ${toneLabel}.
Número de secções desejado: ${sectionCount}.`;

    if (title) {
      prompt += `\nNome da página/empresa: ${title}.`;
    }

    return prompt;
  };

  const handleCreateWithAI = async () => {
    const prompt = buildPrompt();

    setAiGenerating(true);
    setAiStep(0);

    const stepInterval = setInterval(() => {
      setAiStep((prev) => Math.min(prev + 1, AI_STEPS.length - 1));
    }, 2000);

    try {
      const { data, error } = await supabase.functions.invoke('generate-page', {
        body: { prompt },
      });

      clearInterval(stepInterval);

      if (error) throw new Error(error.message || 'Erro ao gerar página');
      if (data?.error) throw new Error(data.error);

      const aiSections: Section[] = (data.sections || []).map((s: any) => ({
        id: nanoid(8),
        type: s.type,
        content: s.content,
        visible: true,
      }));

      const aiTheme: PageTheme = data.theme || { palette: 'slate', fonts: 'modern' };

      if (aiSections.length === 0) throw new Error('A IA não gerou secções válidas');

      const result = await createPage.mutateAsync({
        title: title || data.title || 'Página gerada por IA',
        content: aiSections,
        theme: aiTheme,
      });

      reset();
      onOpenChange(false);
      navigate(`/editor/${result.id}`);
      toast.success('Página gerada com sucesso pela IA! 🎉');
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('AI generation error:', err);
      toast.error(err.message || 'Erro ao gerar página com IA');
    } finally {
      setAiGenerating(false);
    }
  };

  const canAdvanceWizard = () => {
    switch (wizardStep) {
      case 1: return !!businessType;
      case 2: return businessDetails.trim().length >= 10;
      case 3: return !!audience;
      case 4: return true; // value proposition is optional
      case 5: return pageGoals.length > 0;
      case 6: return true; // keywords/competitors optional
      case 7: return true; // references optional
      case 8: return !!tone;
      case 9: return true;
      case 10: return true;
      default: return false;
    }
  };

  const wizardNext = () => {
    if (wizardStep < TOTAL_WIZARD_STEPS) setWizardStep((s) => (s + 1) as AIWizardStep);
    else handleCreateWithAI();
  };

  const wizardBack = () => {
    if (wizardStep > 1) setWizardStep((s) => (s - 1) as AIWizardStep);
    else setStep('choose');
  };

  const getLabel = (list: { value: string; label: string }[], val: string) =>
    list.find((i) => i.value === val)?.label || val;

  const wizardTitles: Record<AIWizardStep, { title: string; desc: string; icon: React.ReactNode }> = {
    1: { title: 'Tipo de negócio', desc: 'Que tipo de negócio é o seu?', icon: <Building2 className="h-4 w-4" /> },
    2: { title: 'Sobre o negócio', desc: 'Conte-nos mais sobre o que faz', icon: <MessageSquare className="h-4 w-4" /> },
    3: { title: 'Público-alvo', desc: 'Quem são os seus clientes?', icon: <Users className="h-4 w-4" /> },
    4: { title: 'Proposta de valor', desc: 'O que torna o seu negócio único?', icon: <Diamond className="h-4 w-4" /> },
    5: { title: 'Objetivo da página', desc: 'Qual é o objetivo principal desta página?', icon: <Target className="h-4 w-4" /> },
    6: { title: 'Palavras-chave', desc: 'Keywords e concorrência (opcional)', icon: <Search className="h-4 w-4" /> },
    7: { title: 'Referências visuais', desc: 'Sites ou estilos de inspiração (opcional)', icon: <Eye className="h-4 w-4" /> },
    8: { title: 'Tom de comunicação', desc: 'Como quer comunicar?', icon: <MessageSquare className="h-4 w-4" /> },
    9: { title: 'Estrutura da página', desc: 'Quantas secções deseja?', icon: <LayoutGrid className="h-4 w-4" /> },
    10: { title: 'Resumo', desc: 'Reveja as suas escolhas antes de gerar', icon: <Sparkles className="h-4 w-4" /> },
  };

  const filteredTemplates = selectedCategory === 'todos'
    ? PAGE_TEMPLATES
    : PAGE_TEMPLATES.filter(t => t.category === selectedCategory);

  const renderWizardContent = () => {
    switch (wizardStep) {
      case 1:
        return (
          <div className="grid grid-cols-2 gap-2">
            {BUSINESS_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setBusinessType(t.value)}
                className={`flex flex-col p-3 rounded-lg border text-left transition-all text-sm ${
                  businessType === t.value
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border hover:bg-muted/50'
                }`}
              >
                <span className="font-medium text-foreground">{t.label}</span>
                <span className="text-[11px] text-muted-foreground mt-0.5">{t.desc}</span>
              </button>
            ))}
          </div>
        );

      case 2:
        return (
          <div className="space-y-3">
            <Input
              placeholder="Nome da empresa / página (opcional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Textarea
              placeholder="Descreva o seu negócio, serviços/produtos principais, e o que o diferencia da concorrência..."
              value={businessDetails}
              onChange={(e) => setBusinessDetails(e.target.value)}
              rows={4}
            />
            <p className="text-[11px] text-muted-foreground">
              💡 Quanto mais detalhes, melhor o resultado. Mínimo 10 caracteres.
            </p>
          </div>
        );

      case 3:
        return (
          <div className="space-y-2">
            {AUDIENCES.map((a) => (
              <button
                key={a.value}
                onClick={() => setAudience(a.value)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-lg border text-left transition-all ${
                  audience === a.value
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border hover:bg-muted/50'
                }`}
              >
                <div>
                  <span className="text-sm font-medium text-foreground">{a.label}</span>
                  <span className="text-xs text-muted-foreground ml-2">{a.desc}</span>
                </div>
              </button>
            ))}
          </div>
        );

      case 4:
        return (
          <div className="space-y-3">
            <Textarea
              placeholder="Ex: Somos a única clínica na região com tecnologia laser de última geração. Oferecemos consultas em 24h e temos uma equipa com 15 anos de experiência..."
              value={valueProposition}
              onChange={(e) => setValueProposition(e.target.value)}
              rows={4}
            />
            <p className="text-[11px] text-muted-foreground">
              💎 Descreva os seus diferenciadores, benefícios únicos e razões para o cliente escolher o seu negócio. <span className="text-muted-foreground/70">(opcional mas recomendado)</span>
            </p>
          </div>
        );

      case 5:
        return (
          <div className="grid grid-cols-2 gap-2">
            {PAGE_GOALS.map((g) => (
              <button
                key={g.value}
                onClick={() => togglePageGoal(g.value)}
                className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all text-sm ${
                  pageGoals.includes(g.value)
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border hover:bg-muted/50'
                }`}
              >
                <span className="text-lg">{g.emoji}</span>
                <span className="font-medium text-foreground">{g.label}</span>
              </button>
            ))}
            <p className="col-span-2 text-[11px] text-muted-foreground">
              🎯 Selecione um ou mais objetivos. A IA vai otimizar a copy para estes objetivos.
            </p>
          </div>
        );

      case 6:
        return (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Palavras-chave SEO</label>
              <Input
                placeholder="Ex: dentista Lisboa, clínica dentária, implantes dentários..."
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Concorrentes de referência</label>
              <Input
                placeholder="Ex: Clínica X, Empresa Y (opcional)"
                value={competitors}
                onChange={(e) => setCompetitors(e.target.value)}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              🔍 Estas informações ajudam a IA a posicionar melhor a sua página. <span className="text-muted-foreground/70">(opcional)</span>
            </p>
          </div>
        );

      case 7:
        return (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">URLs de sites de referência</label>
              <Textarea
                placeholder="Cole até 3 URLs de sites que admira visualmente, um por linha..."
                value={referenceUrls}
                onChange={(e) => setReferenceUrls(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Descreva o estilo visual desejado</label>
              <Textarea
                placeholder="Ex: minimalista com muito espaço branco, dark mode premium, colorido e moderno, corporate elegante..."
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value)}
                rows={3}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              👁️ Estas referências ajudam a IA a criar layouts mais criativos e alinhados com a sua visão. <span className="text-muted-foreground/70">(opcional)</span>
            </p>
          </div>
        );

      case 8:
        return (
          <div className="grid grid-cols-2 gap-2">
            {TONES.map((t) => (
              <button
                key={t.value}
                onClick={() => setTone(t.value)}
                className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all text-sm ${
                  tone === t.value
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border hover:bg-muted/50'
                }`}
              >
                <span className="text-lg">{t.emoji}</span>
                <span className="font-medium text-foreground">{t.label}</span>
              </button>
            ))}
          </div>
        );

      case 9:
        return (
          <div className="space-y-2">
            {SECTION_COUNTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSectionCount(s.value)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-lg border text-left transition-all ${
                  sectionCount === s.value
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted text-sm font-bold text-muted-foreground">
                  {s.value}
                </div>
                <div>
                  <span className="text-sm font-medium text-foreground">{s.label}</span>
                  <span className="text-xs text-muted-foreground ml-2">{s.desc}</span>
                </div>
              </button>
            ))}
          </div>
        );

      case 10: {
        const goalsLabels = pageGoals.map(g => PAGE_GOALS.find(pg => pg.value === g)?.label || g).join(', ');
        const summaryItems: { step: AIWizardStep; label: string; value: string }[] = [
          { step: 1, label: 'Tipo de negócio', value: getLabel(BUSINESS_TYPES, businessType) },
          { step: 2, label: 'Detalhes', value: title ? `${title} — ${businessDetails.slice(0, 60)}${businessDetails.length > 60 ? '...' : ''}` : businessDetails.slice(0, 80) + (businessDetails.length > 80 ? '...' : '') },
          { step: 3, label: 'Público-alvo', value: getLabel(AUDIENCES, audience) },
        ];
        if (valueProposition.trim()) {
          summaryItems.push({ step: 4, label: 'Proposta de valor', value: valueProposition.slice(0, 80) + (valueProposition.length > 80 ? '...' : '') });
        }
        summaryItems.push({ step: 5, label: 'Objetivos', value: goalsLabels || '—' });
        if (keywords.trim() || competitors.trim()) {
          const kw = [keywords.trim() && `Keywords: ${keywords.slice(0, 40)}`, competitors.trim() && `Concorrentes: ${competitors.slice(0, 30)}`].filter(Boolean).join(' · ');
          summaryItems.push({ step: 6, label: 'SEO & Concorrência', value: kw });
        }
        if (referenceUrls.trim() || visualStyle.trim()) {
          const ref = [referenceUrls.trim() && `URLs`, visualStyle.trim() && visualStyle.slice(0, 40)].filter(Boolean).join(' · ');
          summaryItems.push({ step: 7, label: 'Referências visuais', value: ref });
        }
        summaryItems.push(
          { step: 8, label: 'Tom', value: `${TONES.find(t => t.value === tone)?.emoji || ''} ${getLabel(TONES, tone)}` },
          { step: 9, label: 'Secções', value: `${sectionCount} secções` },
        );

        return (
          <ScrollArea className="max-h-[350px]">
            <div className="space-y-2 pr-3">
              {summaryItems.map((item) => (
                <div
                  key={item.step}
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{item.label}</p>
                    <p className="text-sm text-foreground truncate">{item.value}</p>
                  </div>
                  <button
                    onClick={() => setWizardStep(item.step)}
                    className="ml-3 shrink-0 text-xs text-primary hover:underline font-medium"
                  >
                    Editar
                  </button>
                </div>
              ))}
            </div>
          </ScrollArea>
        );
      }
                  Editar
                </button>
              </div>
            ))}
          </div>
        );
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={step === 'template' ? 'sm:max-w-3xl' : 'sm:max-w-lg'} style={{ borderRadius: 'var(--pf-radius-card)' }}>
        <DialogHeader>
          <DialogTitle className="font-display">
            {step === 'choose' && 'Nova Página'}
            {step === 'ai' && (aiGenerating ? 'A gerar a sua página...' : wizardTitles[wizardStep].title)}
            {step === 'template' && 'Escolher Template'}
            {step === 'blank' && 'Construir do Zero'}
          </DialogTitle>
          <DialogDescription>
            {step === 'choose' && 'Como pretende criar a sua página?'}
            {step === 'ai' && !aiGenerating && wizardTitles[wizardStep].desc}
            {step === 'ai' && aiGenerating && AI_STEPS[aiStep]}
            {step === 'template' && 'Escolha um template profissional para começar'}
            {step === 'blank' && 'Comece com uma secção Hero vazia'}
          </DialogDescription>
        </DialogHeader>

        {step === 'choose' && (
          <div className="grid gap-3 py-2">
            <button
              onClick={() => setStep('ai')}
              className="flex items-start gap-4 p-4 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 text-left transition-colors group"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground shrink-0">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">Criar com IA (Guiado)</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Responda a algumas perguntas e a IA cria tudo por si
                </p>
              </div>
            </button>

            <button
              onClick={() => setStep('template')}
              className="flex items-start gap-4 p-4 rounded-xl border border-border hover:bg-muted/50 text-left transition-colors"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted text-muted-foreground shrink-0">
                <LayoutTemplate className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">Escolher Template</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Selecione um template profissional pré-construído
                </p>
              </div>
            </button>

            <button
              onClick={() => setStep('blank')}
              className="flex items-start gap-4 p-4 rounded-xl border border-border hover:bg-muted/50 text-left transition-colors"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-muted text-muted-foreground shrink-0">
                <Hammer className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">Construir do Zero</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Comece com uma página em branco e adicione secções
                </p>
              </div>
            </button>
          </div>
        )}

        {step === 'ai' && (
          <div className="space-y-4 py-2">
            {aiGenerating ? (
              <div className="flex flex-col items-center justify-center py-8 space-y-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Sparkles className="h-7 w-7 text-primary animate-pulse" />
                  </div>
                </div>
                <div className="space-y-2 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <p className="text-sm font-medium text-foreground">{AI_STEPS[aiStep]}</p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 pt-2">
                    {AI_STEPS.map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                          i <= aiStep ? 'bg-primary scale-100' : 'bg-border scale-75'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1">
                  {Array.from({ length: TOTAL_WIZARD_STEPS }, (_, i) => i + 1).map((s) => (
                    <div
                      key={s}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        s <= wizardStep ? 'bg-primary' : 'bg-border'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="sm" onClick={wizardBack} className="gap-1 -ml-2">
                    <ArrowLeft className="h-3.5 w-3.5" /> Voltar
                  </Button>
                  <span className="text-xs text-muted-foreground">{wizardStep} de {TOTAL_WIZARD_STEPS}</span>
                </div>

                {renderWizardContent()}

                <Button
                  onClick={wizardNext}
                  disabled={!canAdvanceWizard()}
                  className="w-full gap-2"
                >
                  {wizardStep === TOTAL_WIZARD_STEPS ? (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Gerar Página com IA
                    </>
                  ) : (
                    <>
                      Continuar
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        )}

        {step === 'template' && (
          <div className="space-y-3 py-2">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setStep('choose')} className="gap-1 -ml-2 shrink-0">
                <ArrowLeft className="h-3.5 w-3.5" /> Voltar
              </Button>
            </div>

            <ScrollArea className="w-full">
              <div className="flex gap-1.5 pb-1">
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      selectedCategory === cat.value
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </ScrollArea>

            <ScrollArea className="h-[400px]">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pr-2">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => handleCreateFromTemplate(tpl)}
                    disabled={createPage.isPending}
                    className="group flex flex-col rounded-xl border border-border hover:border-primary/50 hover:shadow-md transition-all overflow-hidden text-left disabled:opacity-50 bg-card"
                  >
                    <div className="p-2 bg-muted/30 group-hover:bg-primary/5 transition-colors">
                      <PageTemplatePreview sections={tpl.sections} />
                    </div>
                    <div className="p-3 space-y-1 flex-1">
                      <p className="text-sm font-semibold text-foreground leading-tight">{tpl.name}</p>
                      <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">{tpl.description}</p>
                      <div className="flex items-center gap-1 pt-1">
                        <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                          {tpl.sections.length} secções
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {step === 'blank' && (
          <div className="space-y-4 py-2">
            <Button variant="ghost" size="sm" onClick={() => setStep('choose')} className="gap-1 -ml-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar
            </Button>
            <Input
              placeholder="Nome da página"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Button
              onClick={handleCreateBlank}
              disabled={createPage.isPending}
              className="w-full"
            >
              {createPage.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Criar Página
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
