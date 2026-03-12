import { BlankContent, PageElement, TextElementProps, HeadingElementProps, ImageElementProps, ButtonElementProps, DividerElementProps, SpacerElementProps, IconElementProps, VideoElementProps } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';
import { Plus, Type, Heading, ImageIcon, MousePointer, Minus, MoveVertical, Sparkles, Video, GripVertical } from 'lucide-react';
import * as Icons from 'lucide-react';
import { nanoid } from 'nanoid';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, Modifier } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
});

const ELEMENT_TYPES = [
  { type: 'heading', label: 'Título', icon: Heading },
  { type: 'text', label: 'Texto', icon: Type },
  { type: 'image', label: 'Imagem', icon: ImageIcon },
  { type: 'button', label: 'Botão', icon: MousePointer },
  { type: 'divider', label: 'Separador', icon: Minus },
  { type: 'spacer', label: 'Espaçador', icon: MoveVertical },
  { type: 'icon', label: 'Ícone', icon: Sparkles },
  { type: 'video', label: 'Vídeo', icon: Video },
] as const;

function createDefaultElement(type: string): PageElement {
  const id = nanoid(6);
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
  return { id, type: type as any, props: defaults[type] || {} };
}

interface Props {
  content: BlankContent;
  onUpdate?: (content: BlankContent) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
}

function RenderElement({ element, onUpdate, isEditing, isSelected, onSelect }: {
  element: PageElement;
  onUpdate?: (props: Record<string, any>) => void;
  isEditing: boolean;
  isSelected: boolean;
  onSelect?: () => void;
}) {
  const p = element.props;

  // Use capture phase so selection fires before InlineEditable's stopPropagation
  const wrapperClickCapture = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.();
  };

  const selectionRing = isSelected ? 'ring-2 ring-primary/40 ring-offset-1' : '';

  switch (element.type) {
    case 'heading': {
      const hp = p as HeadingElementProps;
      const Tag = hp.level || 'h2';
      const sizes: Record<string, string> = { h1: 'text-4xl md:text-5xl', h2: 'text-3xl md:text-4xl', h3: 'text-2xl md:text-3xl', h4: 'text-xl md:text-2xl' };
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing}`} style={{ textAlign: hp.align || 'center' }}>
          {isEditing && onUpdate ? (
            <InlineEditable value={hp.text} onChange={(v) => onUpdate({ ...p, text: v })} as={Tag} className={`${sizes[Tag]} font-bold`} />
          ) : (
            <Tag className={`${sizes[Tag]} font-bold`} style={{ color: hp.color, fontFamily: 'var(--theme-font-display, inherit)' }}>{hp.text}</Tag>
          )}
        </div>
      );
    }

    case 'text': {
      const tp = p as TextElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing}`} style={{ textAlign: tp.align || 'left' }}>
          {isEditing && onUpdate ? (
            <InlineEditable value={tp.text} onChange={(v) => onUpdate({ ...p, text: v })} as="p" multiline className="text-base" />
          ) : (
            <p style={{ fontSize: tp.fontSize, fontWeight: tp.fontWeight, color: tp.color, fontStyle: tp.italic ? 'italic' : undefined, textDecoration: [tp.underline && 'underline', tp.lineThrough && 'line-through'].filter(Boolean).join(' ') || undefined }}>
              {tp.text}
            </p>
          )}
        </div>
      );
    }

    case 'image': {
      const ip = p as ImageElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing}`}>
          {ip.src ? (
            <img src={ip.src} alt={ip.alt || ''} className={`mx-auto ${ip.shadow ? 'shadow-lg' : ''}`} style={{ borderRadius: ip.borderRadius, maxWidth: `${ip.maxWidth || 100}%`, width: '100%', objectFit: 'cover' }} />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-border rounded-lg bg-muted/30 text-muted-foreground text-sm gap-2">
              <ImageIcon className="h-8 w-8" />
              <span>Adicione uma imagem no painel lateral</span>
            </div>
          )}
        </div>
      );
    }

    case 'button': {
      const bp = p as ButtonElementProps;
      const sizeClasses = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-base', lg: 'h-13 px-8 text-lg' };
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing}`} style={{ textAlign: bp.align || 'center' }}>
          <a href={isEditing ? undefined : bp.link} className={`inline-flex items-center justify-center font-medium transition-colors hover:opacity-90 ${sizeClasses[bp.size || 'md']}`} style={{ background: bp.bgColor || 'hsl(var(--theme-primary))', color: bp.textColor || 'hsl(var(--theme-primary-fg))', borderRadius: bp.borderRadius || 8 }}>
            {isEditing && onUpdate ? (
              <InlineEditable value={bp.text} onChange={(v) => onUpdate({ ...p, text: v })} as="span" />
            ) : bp.text}
          </a>
        </div>
      );
    }

    case 'divider': {
      const dp = p as DividerElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} className={`py-2 rounded-md transition-all ${selectionRing}`}>
          <hr style={{ borderStyle: dp.style || 'solid', borderColor: dp.color || 'hsl(var(--border))', borderWidth: 0, borderTopWidth: dp.thickness || 1 }} />
        </div>
      );
    }

    case 'spacer': {
      const sp = p as SpacerElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing} ${isEditing ? 'border border-dashed border-border/50 bg-muted/10' : ''}`} style={{ height: sp.height || 40 }}>
          {isEditing && <div className="flex items-center justify-center h-full text-[10px] text-muted-foreground">{sp.height || 40}px</div>}
        </div>
      );
    }

    case 'icon': {
      const iconP = p as IconElementProps;
      const LucideIcon = (Icons as any)[iconP.icon] || Icons.Star;
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing}`} style={{ textAlign: iconP.align || 'center' }}>
          <LucideIcon className="inline-block" style={{ width: iconP.size || 48, height: iconP.size || 48, color: iconP.color || 'hsl(var(--theme-primary))' }} />
        </div>
      );
    }

    case 'video': {
      const vp = p as VideoElementProps;
      const getEmbed = (url: string) => {
        const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
        if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
        const vm = url.match(/vimeo\.com\/(\d+)/);
        if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
        return url;
      };
      return (
        <div onClickCapture={wrapperClickCapture} className={`rounded-md transition-all ${selectionRing}`}>
          {vp.url ? (
            <div style={{ aspectRatio: vp.aspectRatio || '16/9' }} className="rounded-lg overflow-hidden">
              <iframe src={getEmbed(vp.url)} className="w-full h-full" allowFullScreen frameBorder="0" />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-border rounded-lg bg-muted/30 text-muted-foreground text-sm gap-2" style={{ aspectRatio: vp.aspectRatio || '16/9' }}>
              <Video className="h-8 w-8" />
              <span>Cole o URL do vídeo no painel lateral</span>
            </div>
          )}
        </div>
      );
    }

    default:
      return null;
  }
}

function SortableElement({ element, onUpdate, isEditing, isSelected, onSelect, onDelete }: {
  element: PageElement;
  onUpdate?: (props: Record<string, any>) => void;
  isEditing: boolean;
  isSelected: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: element.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group">
      <div className="flex items-start gap-0">
        {isEditing && (
          <div
            className="flex-shrink-0 mt-1 cursor-grab active:cursor-grabbing p-1 rounded text-muted-foreground/40 hover:text-muted-foreground transition-colors opacity-0 group-hover:opacity-100"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <RenderElement
            element={element}
            onUpdate={onUpdate}
            isEditing={isEditing}
            isSelected={isSelected}
            onSelect={onSelect}
          />
        </div>
      </div>
      {isEditing && isSelected && (
        <div className="absolute -right-10 top-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={(e) => { e.stopPropagation(); onDelete?.(); }} className="p-1 rounded bg-card border border-border shadow-sm text-destructive text-xs">✕</button>
        </div>
      )}
    </div>
  );
}

export function BlankSection({ content, onUpdate, selectedElementId, onSelectElement }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const isEditing = !!onUpdate;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const addElement = (type: string) => {
    const el = createDefaultElement(type);
    onUpdate?.({ ...content, elements: [...content.elements, el] });
    onSelectElement?.(el.id);
    setAddOpen(false);
  };

  const updateElementProps = (elId: string, props: Record<string, any>) => {
    onUpdate?.({
      ...content,
      elements: content.elements.map((el) => el.id === elId ? { ...el, props } : el),
    });
  };

  const deleteElement = (elId: string) => {
    onUpdate?.({ ...content, elements: content.elements.filter((el) => el.id !== elId) });
    if (selectedElementId === elId) onSelectElement?.(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = content.elements.findIndex((el) => el.id === active.id);
    const newIndex = content.elements.findIndex((el) => el.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onUpdate?.({ ...content, elements: arrayMove(content.elements, oldIndex, newIndex) });
  };

  return (
    <section className="py-12 px-6" style={{ minHeight: content.minHeight || 200 }} onClick={() => onSelectElement?.(null)}>
      <div className="mx-auto max-w-4xl space-y-4">
        {isEditing ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
            <SortableContext items={content.elements.map((el) => el.id)} strategy={verticalListSortingStrategy}>
              {content.elements.map((el) => (
                <SortableElement
                  key={el.id}
                  element={el}
                  onUpdate={(props) => updateElementProps(el.id, props)}
                  isEditing
                  isSelected={selectedElementId === el.id}
                  onSelect={() => onSelectElement?.(el.id)}
                  onDelete={() => deleteElement(el.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        ) : (
          content.elements.map((el) => (
            <div key={el.id}>
              <RenderElement element={el} isEditing={false} isSelected={false} />
            </div>
          ))
        )}

        {isEditing && (
          <Popover open={addOpen} onOpenChange={setAddOpen}>
            <PopoverTrigger asChild>
              <button className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-border/50 rounded-lg text-sm text-muted-foreground hover:border-primary/30 hover:text-primary transition-colors">
                <Plus className="h-4 w-4" />
                Adicionar elemento
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-56 p-2">
              <div className="grid grid-cols-2 gap-1">
                {ELEMENT_TYPES.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => addElement(type)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm rounded-md hover:bg-muted transition-colors text-left"
                  >
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    {label}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </section>
  );
}
