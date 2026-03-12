import { useState, useCallback, useEffect, useRef } from 'react';
import { downloadHtml } from '@/lib/exportHtml';
import { useParams, useNavigate } from 'react-router-dom';
import { usePage, useUpdatePage } from '@/hooks/usePages';
import { EditorSidebar } from '@/components/editor/EditorSidebar';
import { EditorToolbar } from '@/components/editor/EditorToolbar';
import { SectionRenderer } from '@/components/editor/SectionRenderer';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import { getThemeCSSVars } from '@/components/editor/ThemeSelector';
import { Section, SectionContent, SectionStyle, PageTheme, BlankContent } from '@/types/editor';
import { Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SECTION_LABELS, SectionType, createDefaultSection } from '@/types/editor';
import { nanoid } from 'nanoid';
import { useHistory } from '@/hooks/useHistory';

const SECTION_TYPES: SectionType[] = ['hero', 'features', 'cta', 'testimonials', 'faq', 'footer', 'pricing', 'contact', 'stats', 'logobar', 'blank'];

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
      <EditorToolbar
        title={title}
        onTitleChange={setTitle}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onSave={handleSave}
        onPublish={handlePublish}
        onExport={() => downloadHtml(title, sections, theme)}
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
          onSelectSection={setActiveSection}
          onReorder={handleReorder}
          onToggleVisibility={handleToggleVisibility}
          onDelete={handleDeleteSection}
          onAdd={handleAddSection}
          onDuplicate={handleDuplicateSection}
        />

        {/* Canvas */}
        <div className="flex-1 overflow-y-auto bg-muted/20">
          <div className={`mx-auto transition-all duration-300 ${viewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'}`}>
            <div className={`min-h-full bg-card ${viewMode === 'mobile' ? 'shadow-[var(--pf-shadow-lg)] my-6 rounded-2xl overflow-hidden' : ''}`} style={getThemeCSSVars(theme)}>
              {sections.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 text-center">
                  <p className="text-muted-foreground mb-4">Adicione a primeira secção</p>
                  <Popover>
                    <PopoverTrigger asChild>
                      <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
                        <Plus className="h-4 w-4" />
                        Adicionar Secção
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48 p-1">
                      {SECTION_TYPES.map((type) => (
                        <button key={type} onClick={() => handleInsertSection(0, type)} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors">
                          {SECTION_LABELS[type]}
                        </button>
                      ))}
                    </PopoverContent>
                  </Popover>
                </div>
              ) : (
                sections.map((section, index) => (
                  <div key={section.id}>
                    <div
                      className={`relative group cursor-pointer transition-all ${activeSection === section.id ? 'ring-2 ring-primary/30 ring-inset' : ''}`}
                      onClick={() => { setActiveSection(section.id); setSelectedElementId(null); }}
                    >
                      <SectionRenderer
                        section={section}
                        onUpdateContent={(content) => handleUpdateSection(section.id, content)}
                        selectedElementId={activeSection === section.id ? selectedElementId : null}
                        onSelectElement={setSelectedElementId}
                      />
                    </div>

                    {/* Add section divider */}
                    <div className="relative h-0 group/divider">
                      <div className="absolute inset-x-0 -top-3 flex items-center justify-center z-10 opacity-0 group-hover/divider:opacity-100 transition-opacity">
                        <Popover>
                          <PopoverTrigger asChild>
                            <button className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground shadow-md hover:scale-110 transition-transform">
                              <Plus className="h-3 w-3" />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent className="w-48 p-1">
                            {SECTION_TYPES.map((type) => (
                              <button key={type} onClick={() => handleInsertSection(index + 1, type)} className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors">
                                {SECTION_LABELS[type]}
                              </button>
                            ))}
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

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
              const { nanoid: makeId } = require('nanoid');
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
