import { Section, SectionContent, SectionType, BlankContent, SECTION_LABELS } from '@/types/editor';
import { SectionRenderer } from './SectionRenderer';
import { SectionGallery } from './SectionGallery';
import { Plus } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, DragEndEvent, DragOverEvent, DragOverlay, Modifier } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useState, useCallback } from 'react';
import { RenderElement } from './sections/BlankSection';
import { toast } from 'sonner';

const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});

interface Props {
  sections: Section[];
  activeSection: string | null;
  selectedElementId: string | null;
  viewMode: 'desktop' | 'mobile';
  sectionTypes: SectionType[];
  themeStyle: React.CSSProperties;
  onSetActiveSection: (id: string | null) => void;
  onSetSelectedElementId: (id: string | null) => void;
  onUpdateSection: (sectionId: string, content: SectionContent) => void;
  onInsertSection: (index: number, type: SectionType) => void;
  onSectionsChange: (fn: (prev: Section[]) => Section[]) => void;
}

export function EditorCanvas({
  sections,
  activeSection,
  selectedElementId,
  viewMode,
  sectionTypes,
  themeStyle,
  onSetActiveSection,
  onSetSelectedElementId,
  onUpdateSection,
  onInsertSection,
  onSectionsChange,
}: Props) {
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  // Find which section (blank or template with extraElements) contains a given element ID
  const findSectionForElement = useCallback((elementId: string): Section | undefined => {
    return sections.find((s) => {
      if (s.type === 'blank') {
        return (s.content as BlankContent).elements.some((el) => el.id === elementId);
      }
      const extras = (s.content as any).extraElements as any[] | undefined;
      return extras?.some((el: any) => el.id === elementId);
    });
  }, [sections]);

  // Find the active dragged element for overlay
  const activeDragElement = activeDragId
    ? sections
        .flatMap((s) => {
          if (s.type === 'blank') return (s.content as BlankContent).elements;
          return ((s.content as any).extraElements || []) as any[];
        })
        .find((el: any) => el.id === activeDragId)
    : null;

  const handleDragStart = useCallback((event: any) => {
    setActiveDragId(event.active.id as string);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const sourceSection = findSectionForElement(activeId);
    if (!sourceSection) return;

    // Check if over a blank section droppable (id starts with "blank-section-")
    let targetSectionId: string | null = null;
    if (overId.startsWith('blank-section-')) {
      targetSectionId = overId.replace('blank-section-', '');
    } else {
      // Over another element — find its section
      const targetSection = findSectionForElement(overId);
      targetSectionId = targetSection?.id || null;
    }

    if (!targetSectionId || targetSectionId === sourceSection.id) return;

    // Move element from source to target section
    const sourceContent = sourceSection.content as BlankContent;
    const element = sourceContent.elements.find((el) => el.id === activeId);
    if (!element) return;

    const targetSection = sections.find((s) => s.id === targetSectionId);
    if (!targetSection || targetSection.type !== 'blank') return;
    const targetContent = targetSection.content as BlankContent;

    // Find insertion position
    const overIndex = targetContent.elements.findIndex((el) => el.id === overId);
    const insertIndex = overIndex >= 0 ? overIndex : targetContent.elements.length;

    onSectionsChange((prev) =>
      prev.map((s) => {
        if (s.id === sourceSection.id) {
          return {
            ...s,
            content: {
              ...(s.content as BlankContent),
              elements: (s.content as BlankContent).elements.filter((el) => el.id !== activeId),
            },
          };
        }
        if (s.id === targetSectionId) {
          const els = [...(s.content as BlankContent).elements];
          // Avoid duplicates
          if (!els.some((el) => el.id === activeId)) {
            els.splice(insertIndex, 0, element);
          }
          return { ...s, content: { ...(s.content as BlankContent), elements: els } };
        }
        return s;
      })
    );
  }, [findSectionForElement, sections, onSectionsChange]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);

    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const sourceSection = findSectionForElement(activeId);
    if (!sourceSection) return;

    if (sourceSection.type === 'blank') {
      const sourceContent = sourceSection.content as BlankContent;
      const overInSameSection = sourceContent.elements.some((el) => el.id === overId);
      if (overInSameSection) {
        const oldIndex = sourceContent.elements.findIndex((el) => el.id === activeId);
        const newIndex = sourceContent.elements.findIndex((el) => el.id === overId);
        if (oldIndex !== -1 && newIndex !== -1) {
          onUpdateSection(sourceSection.id, {
            ...sourceContent,
            elements: arrayMove(sourceContent.elements, oldIndex, newIndex),
          });
        }
      }
    } else {
      // Template section with extraElements
      const extras = ((sourceSection.content as any).extraElements || []) as any[];
      const overInSameSection = extras.some((el: any) => el.id === overId);
      if (overInSameSection) {
        const oldIndex = extras.findIndex((el: any) => el.id === activeId);
        const newIndex = extras.findIndex((el: any) => el.id === overId);
        if (oldIndex !== -1 && newIndex !== -1) {
          onUpdateSection(sourceSection.id, {
            ...(sourceSection.content as any),
            extraElements: arrayMove(extras, oldIndex, newIndex),
          });
        }
      }
    }
  }, [findSectionForElement, onUpdateSection]);

  return (
    <div className="flex-1 overflow-y-auto bg-muted/20">
      <div className={`mx-auto transition-all duration-300 ${viewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-full'}`}>
        <div className={`min-h-full bg-card ${viewMode === 'mobile' ? 'shadow-[var(--pf-shadow-lg)] my-6 rounded-2xl overflow-hidden' : ''}`} style={themeStyle}>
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
                <PopoverContent className="w-[320px] p-1">
                  <SectionGallery sectionTypes={sectionTypes} onSelect={(type) => onInsertSection(0, type)} />
                </PopoverContent>
              </Popover>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              modifiers={[restrictToVerticalAxis]}
            >
              {sections.map((section, index) => (
                <div key={section.id}>
                  <div
                    className={`relative group cursor-pointer transition-all ${activeSection === section.id ? 'ring-2 ring-primary/30 ring-inset' : ''}`}
                    onClick={(e) => {
                      onSetActiveSection(section.id);
                      // Don't clear element selection if clicking on an extra element
                      if (!(e.target as HTMLElement).closest('[data-extra-element]')) {
                        onSetSelectedElementId(null);
                      }
                    }}
                  >
                    <SectionRenderer
                      section={section}
                      onUpdateContent={(content) => onUpdateSection(section.id, content)}
                      selectedElementId={activeSection === section.id ? selectedElementId : null}
                      onSelectElement={onSetSelectedElementId}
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
                        <PopoverContent className="w-[320px] p-1">
                          <SectionGallery sectionTypes={sectionTypes} onSelect={(type) => onInsertSection(index + 1, type)} />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </div>
              ))}

              <DragOverlay>
                {activeDragElement ? (
                  <div className="bg-card/90 backdrop-blur-sm rounded-lg shadow-lg border border-primary/20 p-2 max-w-md opacity-80">
                    <RenderElement element={activeDragElement} isEditing={false} isSelected={false} />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
        </div>
      </div>
    </div>
  );
}