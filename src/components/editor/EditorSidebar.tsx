import { Section, SECTION_LABELS, SectionType, createDefaultSection } from '@/types/editor';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { GripVertical, Eye, EyeOff, Trash2, Plus, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { nanoid } from 'nanoid';
import { useState } from 'react';

interface SortableItemProps {
  section: Section;
  isActive: boolean;
  onClick: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

function SortableItem({ section, isActive, onClick, onToggleVisibility, onDelete, onDuplicate }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md text-sm cursor-pointer transition-colors group ${
        isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted'
      } ${!section.visible ? 'opacity-40' : ''}`}
      onClick={onClick}
    >
      <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-0.5 text-muted-foreground">
        <GripVertical className="h-3.5 w-3.5" />
      </button>
      <span className="flex-1 truncate text-xs font-medium">{SECTION_LABELS[section.type]}</span>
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
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="opacity-0 group-hover:opacity-100 p-0.5 text-muted-foreground hover:text-destructive transition-opacity"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

interface Props {
  sections: Section[];
  activeId: string | null;
  onSelectSection: (id: string) => void;
  onReorder: (sections: Section[]) => void;
  onToggleVisibility: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: (section: Section) => void;
  onDuplicate: (id: string) => void;
}

const SECTION_TYPES: SectionType[] = ['hero', 'features', 'cta', 'testimonials', 'faq', 'footer', 'pricing', 'contact', 'stats', 'logobar', 'blank'];

export function EditorSidebar({ sections, activeId, onSelectSection, onReorder, onToggleVisibility, onDelete, onAdd, onDuplicate }: Props) {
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

  const handleAdd = (type: SectionType) => {
    const section = createDefaultSection(type, nanoid(8));
    onAdd(section);
    setAddOpen(false);
  };

  return (
    <div className="w-[220px] border-r border-border bg-card flex flex-col shrink-0">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Secções</span>
        <Popover open={addOpen} onOpenChange={setAddOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-48 p-1">
            {SECTION_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => handleAdd(type)}
                className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors"
              >
                {SECTION_LABELS[type]}
              </button>
            ))}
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
                onClick={() => onSelectSection(section.id)}
                onToggleVisibility={() => onToggleVisibility(section.id)}
                onDelete={() => onDelete(section.id)}
                onDuplicate={() => onDuplicate(section.id)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
