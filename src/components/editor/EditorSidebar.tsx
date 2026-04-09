import { Section, SECTION_LABELS, SectionType, createDefaultSection, BlankContent, PageElement } from '@/types/editor';
import { SectionGallery } from './SectionGallery';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { GripVertical, Eye, EyeOff, Trash2, Plus, Copy, ChevronRight, ChevronDown, Layers, Type, Heading, ImageIcon, MousePointer, Minus, MoveVertical, Video, Columns, MessageCircle, Timer, List, Tag, Share2, MapPin, Code, Lock, Unlock } from 'lucide-react';
import * as Icons from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { nanoid } from 'nanoid';
import { useState, useId } from 'react';
import { Slider } from '@/components/ui/slider';

const ELEMENT_ICON_MAP: Record<string, any> = {
  heading: Heading,
  text: Type,
  image: ImageIcon,
  button: MousePointer,
  divider: Minus,
  spacer: MoveVertical,
  icon: (Icons as any).Star,
  video: Video,
  columns: Columns,
  whatsapp: MessageCircle,
  countdown: Timer,
  list: List,
  badge: Tag,
  'social-icons': Share2,
  map: MapPin,
  'html-embed': Code,
};

function getElementsForSection(section: Section): PageElement[] {
  if (section.type === 'blank') {
    return (section.content as BlankContent).elements || [];
  }
  return ((section.content as any).extraElements || []) as PageElement[];
}

function SortableElementLayerItem({
  element,
  isSelected,
  onSelect,
  onUpdateZIndex,
  onToggleLock,
  onDelete,
}: {
  element: PageElement;
  isSelected: boolean;
  onSelect: () => void;
  onUpdateZIndex: (z: number) => void;
  onToggleLock: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: element.id });
  const [showZ, setShowZ] = useState(false);
  const Icon = ELEMENT_ICON_MAP[element.type] || Type;
  const zIndex = element.elementStyle?.zIndex ?? 0;
  const isLocked = !!element.locked;
  const label = element.type === 'heading'
    ? (element.props?.text?.substring(0, 18) || 'Título')
    : element.type === 'text'
      ? (element.props?.text?.substring(0, 18) || 'Texto')
      : element.type === 'button'
        ? (element.props?.text?.substring(0, 18) || 'Botão')
        : element.type;

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} className="ml-4">
      <div
        className={`flex items-center gap-1 px-1.5 py-1 rounded text-[11px] cursor-pointer transition-colors group/el ${
          isSelected ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        } ${isLocked ? 'opacity-60' : ''}`}
        onClick={onSelect}
      >
        <button {...attributes} {...listeners} className={`p-0.5 text-muted-foreground ${isLocked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`} disabled={isLocked}>
          <GripVertical className="h-2.5 w-2.5" />
        </button>
        <Icon className="h-3 w-3 shrink-0" />
        <span className="flex-1 truncate">{label}</span>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
          className={`p-0.5 transition-opacity ${
            isLocked ? 'text-amber-500' : 'opacity-0 group-hover/el:opacity-100 text-muted-foreground hover:text-foreground'
          }`}
          title={isLocked ? 'Desbloquear' : 'Bloquear'}
        >
          {isLocked ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); if (!isLocked && window.confirm('Eliminar este elemento?')) onDelete(); }}
          className={`p-0.5 opacity-0 group-hover/el:opacity-100 text-muted-foreground hover:text-destructive transition-opacity ${isLocked ? 'pointer-events-none' : ''}`}
          title="Eliminar"
          disabled={isLocked}
        >
          <Trash2 className="h-2.5 w-2.5" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setShowZ(!showZ); }}
          className={`px-1 py-0.5 rounded text-[9px] font-mono transition-colors ${
            zIndex !== 0 ? 'bg-primary/10 text-primary' : 'opacity-0 group-hover/el:opacity-100 text-muted-foreground hover:text-foreground'
          }`}
          title="z-index"
        >
          z:{zIndex}
        </button>
      </div>
      {showZ && (
        <div className="ml-4 mr-1 py-1 flex items-center gap-2">
          <span className="text-[9px] text-muted-foreground w-6">z-idx</span>
          <Slider
            value={[zIndex]}
            onValueChange={([v]) => onUpdateZIndex(v)}
            min={-10}
            max={50}
            step={1}
            className="flex-1"
          />
          <span className="text-[9px] font-mono text-muted-foreground w-5 text-right">{zIndex}</span>
        </div>
      )}
    </div>
  );
}

interface SortableItemProps {
  section: Section;
  isActive: boolean;
  selectedElementId: string | null;
  onClick: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onSelectElement: (id: string | null) => void;
  onUpdateElementZIndex: (sectionId: string, elementId: string, z: number) => void;
  onReorderElements: (sectionId: string, elements: PageElement[]) => void;
  onToggleElementLock: (sectionId: string, elementId: string) => void;
  onDeleteElement: (sectionId: string, elementId: string) => void;
}

function SortableItem({
  section,
  isActive,
  selectedElementId,
  onClick,
  onToggleVisibility,
  onDelete,
  onDuplicate,
  onSelectElement,
  onUpdateElementZIndex,
  onReorderElements,
  onToggleElementLock,
  onDeleteElement,
}: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });
  const [expanded, setExpanded] = useState(false);
  const elements = getElementsForSection(section);
  const hasChildren = elements.length > 0;
  const elDndId = useId();
  const elSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleElementDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = elements.findIndex((e) => e.id === active.id);
    const newIdx = elements.findIndex((e) => e.id === over.id);
    if (oldIdx === -1 || newIdx === -1) return;
    onReorderElements(section.id, arrayMove(elements, oldIdx, newIdx));
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-sm cursor-pointer transition-colors group ${
          isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted'
        } ${!section.visible ? 'opacity-40' : ''}`}
        onClick={() => { onClick(); if (!expanded && hasChildren) setExpanded(true); }}
      >
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-0.5 text-muted-foreground">
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        {hasChildren && (
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
            className="p-0.5 text-muted-foreground hover:text-foreground"
          >
            {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          </button>
        )}
        {!hasChildren && <div className="w-4" />}
        <span className="flex-1 truncate text-xs font-medium">{SECTION_LABELS[section.type]}</span>
        {hasChildren && (
          <span className="text-[9px] text-muted-foreground tabular-nums">{elements.length}</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
          className="opacity-0 group-hover:opacity-100 p-0.5 text-muted-foreground hover:text-foreground transition-opacity"
          title="Duplicar"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleVisibility(); }}
          className="opacity-0 group-hover:opacity-100 p-0.5 text-muted-foreground hover:text-foreground transition-opacity"
        >
          {section.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); if (window.confirm('Eliminar esta secção?')) onDelete(); }}
          className="opacity-0 group-hover:opacity-100 p-0.5 text-muted-foreground hover:text-destructive transition-opacity"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {/* Children layers */}
      {expanded && hasChildren && (
        <div className="py-0.5 border-l border-border/40 ml-4 mb-1">
          <DndContext id={elDndId} sensors={elSensors} collisionDetection={closestCenter} onDragEnd={handleElementDragEnd}>
            <SortableContext items={elements.map((e) => e.id)} strategy={verticalListSortingStrategy}>
              {elements.map((el) => (
                <SortableElementLayerItem
                  key={el.id}
                  element={el}
                  isSelected={selectedElementId === el.id}
                  onSelect={() => { onClick(); onSelectElement(el.id); }}
                  onUpdateZIndex={(z) => onUpdateElementZIndex(section.id, el.id, z)}
                  onToggleLock={() => onToggleElementLock(section.id, el.id)}
                  onDelete={() => onDeleteElement(section.id, el.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}

interface Props {
  sections: Section[];
  activeId: string | null;
  selectedElementId: string | null;
  onSelectSection: (id: string) => void;
  onSelectElement: (id: string | null) => void;
  onReorder: (sections: Section[]) => void;
  onToggleVisibility: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (section: Section) => void;
  onDuplicate: (id: string) => void;
  onUpdateSection: (sectionId: string, content: any) => void;
  onReorderElements: (sectionId: string, elements: PageElement[]) => void;
}

const SECTION_TYPES: SectionType[] = ['navbar', 'hero', 'features', 'cta', 'testimonials', 'faq', 'footer', 'pricing', 'contact', 'stats', 'logobar', 'blank'];

export function EditorSidebar({
  sections,
  activeId,
  selectedElementId,
  onSelectSection,
  onSelectElement,
  onReorder,
  onToggleVisibility,
  onDelete,
  onAdd,
  onDuplicate,
  onUpdateSection,
  onReorderElements,
}: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    onReorder(arrayMove(sections, oldIndex, newIndex));
  };

  const handleAdd = (type: SectionType, variant?: string) => {
    const section = createDefaultSection(type, nanoid(8), variant);
    onAdd(section);
    setAddOpen(false);
  };

  const handleUpdateElementZIndex = (sectionId: string, elementId: string, z: number) => {
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;

    if (section.type === 'blank') {
      const content = section.content as BlankContent;
      onUpdateSection(sectionId, {
        ...content,
        elements: content.elements.map((el) =>
          el.id === elementId ? { ...el, elementStyle: { ...el.elementStyle, zIndex: z } } : el
        ),
      });
    } else {
      const content = section.content as any;
      const extras = content.extraElements || [];
      onUpdateSection(sectionId, {
        ...content,
        extraElements: extras.map((el: PageElement) =>
          el.id === elementId ? { ...el, elementStyle: { ...el.elementStyle, zIndex: z } } : el
        ),
      });
    }
  };

  const handleToggleElementLock = (sectionId: string, elementId: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;

    const mapEl = (el: PageElement) =>
      el.id === elementId ? { ...el, locked: !el.locked } : el;

    if (section.type === 'blank') {
      const content = section.content as BlankContent;
      onUpdateSection(sectionId, { ...content, elements: content.elements.map(mapEl) });
    } else {
      const content = section.content as any;
      onUpdateSection(sectionId, { ...content, extraElements: (content.extraElements || []).map(mapEl) });
    }
  };

  const handleDeleteElement = (sectionId: string, elementId: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;

    if (section.type === 'blank') {
      const content = section.content as BlankContent;
      onUpdateSection(sectionId, { ...content, elements: content.elements.filter((el) => el.id !== elementId) });
    } else {
      const content = section.content as any;
      onUpdateSection(sectionId, { ...content, extraElements: (content.extraElements || []).filter((el: PageElement) => el.id !== elementId) });
    }
  };

  return (
    <div className="w-[220px] border-r border-border bg-card flex flex-col shrink-0">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Camadas</span>
        </div>
        <Popover open={addOpen} onOpenChange={setAddOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[320px] p-1">
            <SectionGallery sectionTypes={SECTION_TYPES} onSelect={handleAdd} />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            {sections.map((section) => (
              <SortableItem
                key={section.id}
                section={section}
                isActive={section.id === activeId}
                selectedElementId={activeId === section.id ? selectedElementId : null}
                onClick={() => onSelectSection(section.id)}
                onToggleVisibility={() => onToggleVisibility(section.id)}
                onDelete={() => onDelete(section.id)}
                onDuplicate={() => onDuplicate(section.id)}
                onSelectElement={onSelectElement}
                onUpdateElementZIndex={handleUpdateElementZIndex}
                onReorderElements={onReorderElements}
                onToggleElementLock={handleToggleElementLock}
                onDeleteElement={handleDeleteElement}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
