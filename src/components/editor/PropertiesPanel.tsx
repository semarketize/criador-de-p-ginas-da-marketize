import { Section, SectionContent, SectionStyle, BlankContent, ElementStyle, PageElement, SECTION_LABELS } from '@/types/editor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Sparkles, Loader2, Type, Heading, ImageIcon, MousePointer, Minus, MoveVertical, Video, Columns, MessageCircle, Timer, List, Tag, Share2, MapPin, Code, Plus, ChevronUp, ChevronDown, Lock } from 'lucide-react';
import * as Icons from 'lucide-react';
import { NavbarProperties } from './properties/NavbarProperties';
import { HeroProperties } from './properties/HeroProperties';
import { FeaturesProperties } from './properties/FeaturesProperties';
import { CtaProperties } from './properties/CtaProperties';
import { TestimonialsProperties } from './properties/TestimonialsProperties';
import { FaqProperties } from './properties/FaqProperties';
import { FooterProperties } from './properties/FooterProperties';
import { PricingProperties } from './properties/PricingProperties';
import { ContactProperties } from './properties/ContactProperties';
import { StatsProperties } from './properties/StatsProperties';
import { LogoBarProperties } from './properties/LogoBarProperties';
import { StyleProperties } from './properties/StyleProperties';
import { AdvancedProperties } from './properties/AdvancedProperties';
import { ElementProperties } from './properties/ElementProperties';
import { NavbarStylePanel } from './properties/NavbarStylePanel';
import { HeroStylePanel } from './properties/HeroStylePanel';
import { FeaturesStylePanel } from './properties/FeaturesStylePanel';
import { CtaStylePanel } from './properties/CtaStylePanel';
import { PricingStylePanel } from './properties/PricingStylePanel';
import { TestimonialsStylePanel } from './properties/TestimonialsStylePanel';
import { FaqStylePanel } from './properties/FaqStylePanel';
import { FooterStylePanel } from './properties/FooterStylePanel';
import { ContactStylePanel } from './properties/ContactStylePanel';
import { StatsStylePanel } from './properties/StatsStylePanel';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { createDefaultElement } from './sections/BlankSection';
import { nanoid } from 'nanoid';

interface Props {
  section: Section;
  onUpdateContent: (content: SectionContent) => void;
  onUpdateStyle: (style: SectionStyle) => void;
  onClose: () => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  onAddElement?: (type: string) => void;
}

const ELEMENT_TYPES = [
  { type: 'heading', label: 'Título', icon: Heading },
  { type: 'text', label: 'Texto', icon: Type },
  { type: 'image', label: 'Imagem', icon: ImageIcon },
  { type: 'button', label: 'Botão', icon: MousePointer },
  { type: 'divider', label: 'Separador', icon: Minus },
  { type: 'spacer', label: 'Espaçador', icon: MoveVertical },
  { type: 'icon', label: 'Ícone', icon: (Icons as any).Star },
  { type: 'video', label: 'Vídeo', icon: Video },
  { type: 'columns', label: 'Colunas', icon: Columns },
  { type: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { type: 'countdown', label: 'Countdown', icon: Timer },
  { type: 'list', label: 'Lista', icon: List },
  { type: 'badge', label: 'Badge', icon: Tag },
  { type: 'social-icons', label: 'Social', icon: Share2 },
  { type: 'map', label: 'Mapa', icon: MapPin },
  { type: 'html-embed', label: 'HTML', icon: Code },
] as const;

export function PropertiesPanel({ section, onUpdateContent, onUpdateStyle, onClose, selectedElementId, onSelectElement, onAddElement }: Props) {
  const [isImproving, setIsImproving] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [showExtraElements, setShowExtraElements] = useState(false);

  const isBlank = section.type === 'blank';
  const blankContent = isBlank ? (section.content as BlankContent) : null;
  const selectedElement = blankContent?.elements.find((el) => el.id === selectedElementId);

  // Also search in extraElements for template sections
  const selectedExtraElement = !isBlank && selectedElementId
    ? ((section.content as any).extraElements || []).find((el: PageElement) => el.id === selectedElementId)
    : null;

  // For template sections with extraElements
  const hasExtraElements = !isBlank && 'extraElements' in (section.content as any);
  const extraElements: PageElement[] = (!isBlank && (section.content as any).extraElements) || [];

  const canImprove = !isBlank;

  const handleImproveWithAI = async () => {
    setIsImproving(true);
    try {
      const { data, error } = await supabase.functions.invoke('improve-section', {
        body: {
          sectionType: section.type,
          content: section.content,
          style: section.style,
          ...(aiPrompt.trim() ? { prompt: aiPrompt.trim() } : {}),
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      // Apply content and style separately
      if (data.content) {
        onUpdateContent(data.content);
      } else if (!data.style) {
        // Legacy: response is the content directly
        onUpdateContent(data);
      }
      if (data.style) {
        onUpdateStyle({ ...(section.style || {}), ...data.style });
      }

      setAiPrompt('');
      setShowPrompt(false);
      toast.success('Secção melhorada com IA!');
    } catch (e: any) {
      console.error('AI improve error:', e);
      toast.error(e.message || 'Erro ao melhorar com IA');
    } finally {
      setIsImproving(false);
    }
  };

  const handleUpdateElementStyle = (elementStyle: ElementStyle) => {
    if (!blankContent || !selectedElement) return;
    onUpdateContent({
      ...blankContent,
      elements: blankContent.elements.map((el) =>
        el.id === selectedElement.id ? { ...el, elementStyle } : el
      ),
    });
  };

  const addExtraElement = (type: string) => {
    const newEl = createDefaultElement(type);
    const content = section.content as any;
    const extras = content.extraElements || [];
    onUpdateContent({ ...content, extraElements: [...extras, newEl] });
  };

  const removeExtraElement = (elId: string) => {
    const content = section.content as any;
    onUpdateContent({ ...content, extraElements: (content.extraElements || []).filter((el: PageElement) => el.id !== elId) });
  };

  const handleUpdateExtraElementStyle = (elementStyle: ElementStyle) => {
    if (!selectedExtraElement) return;
    const content = section.content as any;
    const extras = content.extraElements || [];
    onUpdateContent({
      ...content,
      extraElements: extras.map((el: PageElement) =>
        el.id === selectedExtraElement.id ? { ...el, elementStyle } : el
      ),
    });
  };

  const renderContentPanel = () => {
    // Locked element guard
    const lockedElement = selectedExtraElement || selectedElement;
    if (lockedElement?.locked) {
      return (
        <div className="space-y-3">
          {!isBlank && (
            <button onClick={() => onSelectElement?.(null)} className="flex items-center gap-1 text-xs text-primary hover:underline mb-2">
              ← Voltar à secção
            </button>
          )}
          <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
            <Lock className="h-8 w-8 text-amber-500/60" />
            <p className="text-xs font-medium">Elemento bloqueado</p>
            <p className="text-[11px]">Desbloqueie no painel de camadas para editar.</p>
          </div>
        </div>
      );
    }

    // Edit extra element in template section
    if (!isBlank && selectedExtraElement) {
      return (
        <>
          <button
            onClick={() => onSelectElement?.(null)}
            className="flex items-center gap-1 text-xs text-primary hover:underline mb-2"
          >
            ← Voltar à secção
          </button>
          <ElementProperties
            element={selectedExtraElement}
            onUpdate={(props) => {
              const content = section.content as any;
              onUpdateContent({
                ...content,
                extraElements: (content.extraElements || []).map((el: PageElement) =>
                  el.id === selectedExtraElement.id ? { ...el, props } : el
                ),
              });
            }}
            onUpdateStyle={handleUpdateExtraElementStyle}
            onDelete={() => {
              const content = section.content as any;
              onUpdateContent({
                ...content,
                extraElements: (content.extraElements || []).filter((el: PageElement) => el.id !== selectedExtraElement.id),
              });
              onSelectElement?.(null);
            }}
          />
        </>
      );
    }

    if (isBlank && selectedElement) {
      return (
        <ElementProperties
          element={selectedElement}
          onUpdate={(props) => {
            onUpdateContent({
              ...blankContent!,
              elements: blankContent!.elements.map((el) => el.id === selectedElement.id ? { ...el, props } : el),
            });
          }}
          onUpdateStyle={handleUpdateElementStyle}
          onDelete={() => {
            onUpdateContent({
              ...blankContent!,
              elements: blankContent!.elements.filter((el) => el.id !== selectedElement.id),
            });
            onSelectElement?.(null);
          }}
        />
      );
    }

    const props = { content: section.content as any, onUpdate: onUpdateContent };

    const templatePanel = (() => {
      switch (section.type) {
        case 'navbar': return <NavbarProperties {...props} />;
        case 'hero': return <HeroProperties {...props} />;
        case 'features': return <FeaturesProperties {...props} />;
        case 'cta': return <CtaProperties {...props} />;
        case 'testimonials': return <TestimonialsProperties {...props} />;
        case 'faq': return <FaqProperties {...props} />;
        case 'footer': return <FooterProperties {...props} />;
        case 'pricing': return <PricingProperties {...props} />;
        case 'contact': return <ContactProperties {...props} />;
        case 'stats': return <StatsProperties {...props} />;
        case 'logobar': return <LogoBarProperties {...props} />;
        case 'blank': return onAddElement ? (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Adicionar elemento à secção:</p>
            <div className="grid grid-cols-2 gap-1.5">
              {ELEMENT_TYPES.map(({ type, label, icon: Icon }) => (
                <button
                  key={type}
                  onClick={() => onAddElement(type)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg border border-border hover:bg-muted hover:border-primary/30 transition-colors text-left"
                >
                  <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  {label}
                </button>
              ))}
            </div>
            {(section.content as BlankContent).elements.length > 0 && (
              <p className="text-[11px] text-muted-foreground text-center pt-2">Clique num elemento no canvas para editar</p>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-sm text-muted-foreground">
            <p>Clique num elemento no canvas para editar as suas propriedades</p>
          </div>
        );
        default: return null;
      }
    })();

    // For template sections, add extra elements UI
    if (!isBlank && section.type !== 'blank') {
      return (
        <>
          {templatePanel}

          {/* Extra elements section */}
          <Separator className="my-3" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-muted-foreground">Elementos Extra</Label>
              <button
                onClick={() => setShowExtraElements(!showExtraElements)}
                className="flex items-center gap-1 px-2 py-1 text-[11px] rounded-md border border-border text-muted-foreground hover:bg-muted hover:border-primary/30 transition-colors"
              >
                <Plus className="h-3 w-3" />
                Adicionar
              </button>
            </div>

            {showExtraElements && (
              <div className="grid grid-cols-2 gap-1.5">
                {ELEMENT_TYPES.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => { addExtraElement(type); setShowExtraElements(false); }}
                    className="flex items-center gap-2 px-2 py-2 text-xs rounded-lg border border-border hover:bg-muted hover:border-primary/30 transition-colors text-left"
                  >
                    <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            )}

            {extraElements.length > 0 && (
              <div className="space-y-1">
                {extraElements.map((el, idx) => (
                  <div key={el.id} className={`flex items-center justify-between px-2 py-1.5 rounded border text-xs cursor-pointer transition-colors ${selectedElementId === el.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:bg-muted'}`} onClick={() => onSelectElement?.(el.id)}>
                    <span className="text-muted-foreground">{el.type}</span>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => {
                          if (idx === 0) return;
                          const newExtras = [...extraElements];
                          [newExtras[idx - 1], newExtras[idx]] = [newExtras[idx], newExtras[idx - 1]];
                          onUpdateContent({ ...(section.content as any), extraElements: newExtras });
                        }}
                        disabled={idx === 0}
                        className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => {
                          if (idx === extraElements.length - 1) return;
                          const newExtras = [...extraElements];
                          [newExtras[idx], newExtras[idx + 1]] = [newExtras[idx + 1], newExtras[idx]];
                          onUpdateContent({ ...(section.content as any), extraElements: newExtras });
                        }}
                        disabled={idx === extraElements.length - 1}
                        className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </button>
                      <button onClick={() => removeExtraElement(el.id)} className="text-destructive hover:text-destructive/80 text-[10px] ml-1">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      );
    }

    return templatePanel;
  };

  const renderSectionStylePanel = () => {
    if (isBlank) return null;
    const props = { content: section.content as any, onUpdate: onUpdateContent };
    switch (section.type) {
      case 'navbar': return <NavbarStylePanel {...props} />;
      case 'hero': return <HeroStylePanel {...props} />;
      case 'features': return <FeaturesStylePanel {...props} />;
      case 'cta': return <CtaStylePanel {...props} />;
      case 'pricing': return <PricingStylePanel {...props} />;
      case 'testimonials': return <TestimonialsStylePanel {...props} />;
      case 'faq': return <FaqStylePanel {...props} />;
      case 'footer': return <FooterStylePanel {...props} />;
      case 'contact': return <ContactStylePanel {...props} />;
      case 'stats': return <StatsStylePanel {...props} />;
      default: return null;
    }
  };

  const panelTitle = (isBlank && selectedElement)
    ? `Elemento: ${selectedElement.type}`
    : selectedExtraElement
      ? `Elemento: ${selectedExtraElement.type}`
      : SECTION_LABELS[section.type];

  return (
    <div className="w-[320px] border-l border-border bg-card flex flex-col shrink-0 h-full">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">{panelTitle}</span>
        <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <Tabs defaultValue="content" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="mx-3 mt-2 shrink-0">
          <TabsTrigger value="content" className="flex-1 text-xs">Conteúdo</TabsTrigger>
          <TabsTrigger value="style" className="flex-1 text-xs">Estilo</TabsTrigger>
          <TabsTrigger value="advanced" className="flex-1 text-xs">Avançado</TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="content" className="p-3 space-y-4 mt-0">
            {canImprove && (
              <div className="space-y-2">
                <div className="flex gap-1">
                  <button
                    onClick={() => showPrompt ? handleImproveWithAI() : setShowPrompt(true)}
                    disabled={isImproving}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-primary hover:from-primary/20 hover:to-accent/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isImproving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    {isImproving ? 'A melhorar...' : showPrompt ? 'Enviar' : 'Melhorar com IA'}
                  </button>
                  {showPrompt && (
                    <button
                      onClick={() => { setShowPrompt(false); setAiPrompt(''); }}
                      className="px-2 py-2 rounded-lg text-xs border border-border text-muted-foreground hover:bg-muted transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {showPrompt && (
                  <textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Ex: muda as cores para azul e branco, torna o título mais impactante..."
                    className="w-full text-xs rounded-lg border border-border bg-background px-3 py-2 min-h-[60px] placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleImproveWithAI();
                      }
                    }}
                  />
                )}
              </div>
            )}
            {renderContentPanel()}
          </TabsContent>
          <TabsContent value="style" className="p-3 space-y-4 mt-0">
            {/* Section-specific style controls (typography, colors, buttons) */}
            {renderSectionStylePanel()}
            {renderSectionStylePanel() && (
              <>
                <Separator className="my-2" />
                <Label className="text-xs font-semibold text-muted-foreground">Secção</Label>
              </>
            )}
            {/* General section style (background, padding, shadow, etc.) */}
            <StyleProperties style={section.style || {}} onUpdate={onUpdateStyle} />
          </TabsContent>
          <TabsContent value="advanced" className="p-3 space-y-4 mt-0">
            <AdvancedProperties style={section.style || {}} onUpdate={onUpdateStyle} />
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
