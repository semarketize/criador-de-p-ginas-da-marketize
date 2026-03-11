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
import { Bot, LayoutTemplate, Hammer, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TEMPLATES = [
  {
    name: 'Serviço Profissional',
    description: 'Ideal para consultórios, escritórios e serviços',
    sections: ['hero', 'features', 'testimonials', 'cta', 'faq', 'footer'] as const,
  },
  {
    name: 'Produto Digital',
    description: 'Perfeito para SaaS, apps e ferramentas',
    sections: ['hero', 'features', 'cta', 'testimonials', 'footer'] as const,
  },
  {
    name: 'Evento / Lançamento',
    description: 'Para webinars, eventos e lançamentos',
    sections: ['hero', 'cta', 'faq', 'footer'] as const,
  },
  {
    name: 'Negócio Local',
    description: 'Restaurantes, lojas e comércios locais',
    sections: ['hero', 'features', 'testimonials', 'faq', 'footer'] as const,
  },
];

const AI_STEPS = [
  'A analisar o seu negócio...',
  'A gerar copy persuasiva...',
  'A escolher as melhores secções...',
  'A montar a sua página...',
];

type Step = 'choose' | 'ai' | 'template' | 'blank';

export function NewPageDialog({ open, onOpenChange }: Props) {
  const [step, setStep] = useState<Step>('choose');
  const [title, setTitle] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiStep, setAiStep] = useState(0);
  const createPage = useCreatePage();
  const navigate = useNavigate();

  const reset = () => {
    setStep('choose');
    setTitle('');
    setAiPrompt('');
    setAiGenerating(false);
    setAiStep(0);
  };

  const handleClose = (val: boolean) => {
    if (aiGenerating) return; // prevent closing while generating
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

  const handleCreateFromTemplate = async (templateIndex: number) => {
    const template = TEMPLATES[templateIndex];
    const sections: Section[] = template.sections.map((type) =>
      createDefaultSection(type, nanoid(8))
    );
    const result = await createPage.mutateAsync({
      title: title || template.name,
      content: sections,
    });
    handleClose(false);
    navigate(`/editor/${result.id}`);
  };

  const handleCreateWithAI = async () => {
    if (!aiPrompt.trim()) {
      toast.error('Descreva o seu negócio para a IA poder gerar a página.');
      return;
    }

    setAiGenerating(true);
    setAiStep(0);

    // Animate through steps
    const stepInterval = setInterval(() => {
      setAiStep((prev) => Math.min(prev + 1, AI_STEPS.length - 1));
    }, 2000);

    try {
      const { data, error } = await supabase.functions.invoke('generate-page', {
        body: { prompt: aiPrompt },
      });

      clearInterval(stepInterval);

      if (error) {
        throw new Error(error.message || 'Erro ao gerar página');
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      // Parse AI response into sections
      const aiSections: Section[] = (data.sections || []).map((s: any) => ({
        id: nanoid(8),
        type: s.type,
        content: s.content,
        visible: true,
      }));

      const aiTheme: PageTheme = data.theme || { palette: 'slate', fonts: 'modern' };

      if (aiSections.length === 0) {
        throw new Error('A IA não gerou secções válidas');
      }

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

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg" style={{ borderRadius: 'var(--pf-radius-card)' }}>
        <DialogHeader>
          <DialogTitle className="font-display">
            {step === 'choose' && 'Nova Página'}
            {step === 'ai' && (aiGenerating ? 'A gerar a sua página...' : 'Descrever à IA')}
            {step === 'template' && 'Escolher Template'}
            {step === 'blank' && 'Construir do Zero'}
          </DialogTitle>
          <DialogDescription>
            {step === 'choose' && 'Como pretende criar a sua página?'}
            {step === 'ai' && !aiGenerating && 'Descreva o seu negócio e a IA cria a página por si'}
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
                <p className="font-medium text-sm text-foreground">Descrever à IA</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Descreva o que precisa e a IA cria tudo — copy, secções e estrutura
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
                  {/* Progress dots */}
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
                <Button variant="ghost" size="sm" onClick={() => setStep('choose')} className="gap-1 -ml-2">
                  <ArrowLeft className="h-3.5 w-3.5" /> Voltar
                </Button>
                <Input
                  placeholder="Nome da página (opcional)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{ borderRadius: 'var(--pf-radius-ui)' }}
                />
                <Textarea
                  placeholder="Ex: Sou dentista em Lisboa e quero uma página para atrair novos pacientes. Ofereço limpezas, branqueamentos e implantes. O meu diferencial é o atendimento personalizado e os preços acessíveis."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={5}
                  style={{ borderRadius: 'var(--pf-radius-ui)' }}
                />
                <p className="text-[11px] text-muted-foreground">
                  💡 Quanto mais detalhes fornecer, melhor será o resultado. Inclua: tipo de negócio, serviços, público-alvo e diferenciadores.
                </p>
                <Button
                  onClick={handleCreateWithAI}
                  disabled={!aiPrompt.trim()}
                  className="w-full gap-2"
                  style={{ borderRadius: 'var(--pf-radius-ui)' }}
                >
                  <Sparkles className="h-4 w-4" />
                  Gerar Página com IA
                </Button>
              </>
            )}
          </div>
        )}

        {step === 'template' && (
          <div className="space-y-3 py-2">
            <Button variant="ghost" size="sm" onClick={() => setStep('choose')} className="gap-1 -ml-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar
            </Button>
            {TEMPLATES.map((tpl, i) => (
              <button
                key={i}
                onClick={() => handleCreateFromTemplate(i)}
                disabled={createPage.isPending}
                className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 text-left transition-colors disabled:opacity-50"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted text-xs font-medium text-muted-foreground">
                  {tpl.sections.length}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{tpl.name}</p>
                  <p className="text-xs text-muted-foreground">{tpl.description}</p>
                </div>
              </button>
            ))}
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
              style={{ borderRadius: 'var(--pf-radius-ui)' }}
            />
            <Button
              onClick={handleCreateBlank}
              disabled={createPage.isPending}
              className="w-full"
              style={{ borderRadius: 'var(--pf-radius-ui)' }}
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
