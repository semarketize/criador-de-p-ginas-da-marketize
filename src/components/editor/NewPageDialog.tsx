import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useCreatePage } from '@/hooks/usePages';
import { createDefaultSection, Section } from '@/types/editor';
import { nanoid } from 'nanoid';
import { Bot, LayoutTemplate, Hammer, ArrowLeft, Loader2 } from 'lucide-react';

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

type Step = 'choose' | 'ai' | 'template' | 'blank';

export function NewPageDialog({ open, onOpenChange }: Props) {
  const [step, setStep] = useState<Step>('choose');
  const [title, setTitle] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const createPage = useCreatePage();
  const navigate = useNavigate();

  const reset = () => {
    setStep('choose');
    setTitle('');
    setAiPrompt('');
  };

  const handleClose = (val: boolean) => {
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
    // For now, create with default sections — AI generation will be added later
    const sections: Section[] = ['hero', 'features', 'cta', 'testimonials', 'faq', 'footer'].map(
      (type) => createDefaultSection(type as any, nanoid(8))
    );
    const result = await createPage.mutateAsync({
      title: title || 'Página gerada por IA',
      content: sections,
    });
    handleClose(false);
    navigate(`/editor/${result.id}`);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg" style={{ borderRadius: 'var(--pf-radius-card)' }}>
        <DialogHeader>
          <DialogTitle className="font-display">
            {step === 'choose' && 'Nova Página'}
            {step === 'ai' && 'Descrever à IA'}
            {step === 'template' && 'Escolher Template'}
            {step === 'blank' && 'Construir do Zero'}
          </DialogTitle>
          <DialogDescription>
            {step === 'choose' && 'Como pretende criar a sua página?'}
            {step === 'ai' && 'Descreva o seu negócio e a IA cria a página por si'}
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
                  Descreva o que precisa e a IA cria tudo — copy, secções e imagens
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
              placeholder="Ex: Sou dentista em Lisboa e quero uma página para atrair novos pacientes. Ofereço limpezas, branqueamentos e implantes."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              rows={4}
              style={{ borderRadius: 'var(--pf-radius-ui)' }}
            />
            <Button
              onClick={handleCreateWithAI}
              disabled={createPage.isPending}
              className="w-full gap-2"
              style={{ borderRadius: 'var(--pf-radius-ui)' }}
            >
              {createPage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
              Gerar Página com IA
            </Button>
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
