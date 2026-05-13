import { useState, useCallback, useEffect, useRef } from 'react';
import { downloadHtml } from '@/lib/exportHtml';
import { useParams, useNavigate } from 'react-router-dom';
import { usePage, useUpdatePage } from '@/hooks/usePages';
import { EditorSidebar } from '@/components/editor/EditorSidebar';
import { EditorToolbar } from '@/components/editor/EditorToolbar';
import { EditorCanvas } from '@/components/editor/EditorCanvas';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { getThemeCSSVars } from '@/components/editor/ThemeSelector';
import { Section, SectionContent, SectionStyle, PageTheme, BlankContent, PageElement } from '@/types/editor';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { SECTION_LABELS, SectionType, createDefaultSection } from '@/types/editor';
import { nanoid } from 'nanoid';
import { useHistory } from '@/hooks/useHistory';
import { PageHead } from '@/components/PageHead';

const SECTION_TYPES: SectionType[] = ['navbar', 'hero', 'features', 'cta', 'testimonials', 'faq', 'footer', 'pricing', 'contact', 'stats', 'logobar', 'blank'];

const AUTOSAVE_INTERVAL = 30000;

interface EditorState {
  sections: Section[];
  title: string;
  theme: PageTheme;
}

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const { data: page, isLoading } = usePage(id);
  const updatePage = useUpdatePage();
  const navigate = useNavigate();

  const { state: editorState, push: pushHistory, undo, redo, canUndo, canRedo, reset } = useHistory<EditorState>({
    sections: [],
    title: '',
    theme: { palette: 'slate', fonts: 'modern' },
  });

  const { sections, title, theme } = editorState;

  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const initialized = useRef(false);

  useEffect(() => {
    if (page && !initialized.current) {
      reset({ sections: page.content, title: page.title, theme: page.theme });
      initialized.current = true;
    }
  }, [page, reset]);

  useEffect(() => {
    if (initialized.current) {
      setHasUnsavedChanges(true);
      setAutoSaveStatus('unsaved');
    }
  }, [editorState]);

  // Autosave
  useEffect(() => {
    if (!id || !initialized.current) return;
    const interval = setInterval(async () => {
      if (hasUnsavedChanges && !updatePage.isPending) {
        setAutoSaveStatus('saving');
        try {
          await updatePage.mutateAsync({ id, title, content: sections, theme });
          setHasUnsavedChanges(false);
          setAutoSaveStatus('saved');
        } catch {
          setAutoSaveStatus('unsaved');
        }
      }
    }, AUTOSAVE_INTERVAL);
    return () => clearInterval(interval);
  }, [id, title, sections, theme, hasUnsavedChanges, updatePage]);

  const update = useCallback((patch: Partial<EditorState>) => {
    pushHistory({ ...editorState, ...patch });
  }, [editorState, pushHistory]);

  const setSections = useCallback((fn: (prev: Section[]) => Section[]) => {
    update({ sections: fn(sections) });
  }, [sections, update]);

  const setTitle = useCallback((t: string) => update({ title: t }), [update]);
  const setTheme = useCallback((t: PageTheme) => update({ theme: t }), [update]);

  const handleSave = useCallback(async () => {
    if (!id) return;
    await updatePage.mutateAsync({ id, title, content: sections, theme });
    setHasUnsavedChanges(false);
    setAutoSaveStatus('saved');
    toast.success('Página guardada!');
  }, [id, title, sections, theme, updatePage]);

  const handlePublish = useCallback(async () => {
    if (!id) return;
    await updatePage.mutateAsync({ id, title, content: sections, theme, status: 'published' });
    setHasUnsavedChanges(false);
    setAutoSaveStatus('saved');
    toast.success('Página publicada!');
  }, [id, title, sections, theme, updatePage]);

  const handleUnpublish = useCallback(async () => {
    if (!id) return;
    await updatePage.mutateAsync({ id, status: 'draft' });
    setHasUnsavedChanges(false);
    setAutoSaveStatus('saved');
    toast.success('Página despublicada.');
  }, [id, updatePage]);

  const handleUpdateSection = useCallback((sectionId: string, content: SectionContent) => {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, content } : s)));
  }, [setSections]);

  const handleUpdateSectionStyle = useCallback((sectionId: string, style: SectionStyle) => {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, style } : s)));
  }, [setSections]);

  const handleToggleVisibility = useCallback((sectionId: string) => {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, visible: !s.visible } : s)));
  }, [setSections]);

  const handleDeleteSection = useCallback((sectionId: string) => {
    setSections((prev) => prev.filter((s) => s.id !== sectionId));
    if (activeSection === sectionId) setActiveSection(null);
  }, [activeSection, setSections]);

  const handleAddSection = useCallback((section: Section) => {
    setSections((prev) => [...prev, section]);
    setActiveSection(section.id);
  }, [setSections]);

  const handleDuplicateSection = useCallback((sectionId: string) => {
    setSections((prev) => {
      const index = prev.findIndex((s) => s.id === sectionId);
      if (index === -1) return prev;
      const original = prev[index];
      const duplicate: Section = { ...JSON.parse(JSON.stringify(original)), id: nanoid(8) };
      const next = [...prev];
      next.splice(index + 1, 0, duplicate);
      return next;
    });
  }, [setSections]);

  const handleInsertSection = useCallback((index: number, type: SectionType) => {
    const section = createDefaultSection(type, nanoid(8));
    setSections((prev) => {
      const next = [...prev];
      next.splice(index, 0, section);
      return next;
    });
    setActiveSection(section.id);
  }, [setSections]);

  const handleReorder = useCallback((newSections: Section[]) => {
    update({ sections: newSections });
  }, [update]);

  const handleReorderElements = useCallback((sectionId: string, newElements: PageElement[]) => {
    setSections((prev) => prev.map((s) => {
      if (s.id !== sectionId) return s;
      if (s.type === 'blank') {
        return { ...s, content: { ...(s.content as BlankContent), elements: newElements } };
      }
      return { ...s, content: { ...(s.content as any), extraElements: newElements } };
    }));
  }, [setSections]);

  const activeSectionData = sections.find((s) => s.id === activeSection);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-muted-foreground">Página não encontrada</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <PageHead title={`Editor — ${title || 'Página'}`} description="Editor visual de páginas com drag-and-drop, secções e elementos avançados." path="/editor" noindex />
      <EditorToolbar
        title={title}
        onTitleChange={setTitle}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onSave={handleSave}
        onPublish={handlePublish}
        onUnpublish={page.status === 'published' ? handleUnpublish : undefined}
        onExport={() => downloadHtml(title, sections, theme)}
        onPreview={page.slug ? () => window.open(`/p/${page.slug}`, '_blank') : undefined}
        isSaving={updatePage.isPending}
        isPublished={page.status === 'published'}
        theme={theme}
        onThemeChange={setTheme}
        autoSaveStatus={autoSaveStatus}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      <div className="flex flex-1 overflow-hidden">
        <EditorSidebar
          sections={sections}
          activeId={activeSection}
          selectedElementId={selectedElementId}
          onSelectSection={setActiveSection}
          onSelectElement={setSelectedElementId}
          onReorder={handleReorder}
          onToggleVisibility={handleToggleVisibility}
          onDelete={handleDeleteSection}
          onAdd={handleAddSection}
          onDuplicate={handleDuplicateSection}
          onUpdateSection={handleUpdateSection}
          onReorderElements={handleReorderElements}
        />

        <EditorCanvas
          sections={sections}
          activeSection={activeSection}
          selectedElementId={selectedElementId}
          viewMode={viewMode}
          sectionTypes={SECTION_TYPES}
          themeStyle={getThemeCSSVars(theme)}
          onSetActiveSection={setActiveSection}
          onSetSelectedElementId={setSelectedElementId}
          onUpdateSection={handleUpdateSection}
          onInsertSection={handleInsertSection}
          onSectionsChange={setSections}
        />

        {/* Properties Panel */}
        {activeSectionData && (
          <PropertiesPanel
            section={activeSectionData}
            onUpdateContent={(content) => handleUpdateSection(activeSectionData.id, content)}
            onUpdateStyle={(style) => handleUpdateSectionStyle(activeSectionData.id, style)}
            onClose={() => setActiveSection(null)}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onAddElement={activeSectionData.type === 'blank' ? (type: string) => {
              const blankContent = activeSectionData.content as BlankContent;
              const defaults: Record<string, Record<string, any>> = {
                heading: { text: 'Novo título', level: 'h2', align: 'center' },
                text: { text: 'Escreva o seu texto aqui. Clique para editar.', fontSize: 16, fontWeight: '400', align: 'left' },
                image: { src: '', alt: '', borderRadius: 8, maxWidth: 100 },
                button: { text: 'Clique aqui', link: '#', size: 'md', borderRadius: 8, align: 'center' },
                divider: { style: 'solid', thickness: 1 },
                spacer: { height: 40 },
                icon: { icon: 'Star', size: 48, align: 'center' },
                video: { url: '', aspectRatio: '16/9' },
                columns: { layout: '50-50', columns: [{ elements: [] }, { elements: [] }], gap: 16 },
                whatsapp: { phone: '', message: 'Olá! Gostaria de saber mais informações.', label: 'Fale connosco', position: 'floating-right', size: 56, bgColor: '#25D366' },
                countdown: { targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), label: 'Oferta termina em:', expiredMessage: 'Oferta expirada!', variant: 'boxes', size: 'md', bgColor: '', textColor: '', labelColor: '' },
              };
              const el = { id: nanoid(6), type, props: defaults[type] || {} };
              handleUpdateSection(activeSectionData.id, {
                ...blankContent,
                elements: [...blankContent.elements, el],
              } as any);
              setSelectedElementId(el.id);
            } : undefined}
          />
        )}
      </div>
    </div>
  );
}
