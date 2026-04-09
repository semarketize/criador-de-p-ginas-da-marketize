import { BlankContent, PageElement, ElementStyle, TextElementProps, HeadingElementProps, ImageElementProps, ButtonElementProps, DividerElementProps, SpacerElementProps, IconElementProps, VideoElementProps, ColumnsElementProps, WhatsAppElementProps, CountdownElementProps, ListElementProps, BadgeElementProps, SocialIconsElementProps, MapElementProps, HtmlEmbedElementProps, getColumnWidths, COLUMN_LAYOUTS } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';
import { Plus, Type, Heading, ImageIcon, MousePointer, Minus, MoveVertical, Sparkles, Video, GripVertical, Columns, MessageCircle, Timer, List, Tag, Share2, MapPin, Code } from 'lucide-react';
import * as Icons from 'lucide-react';
import { nanoid } from 'nanoid';
import { useState, useEffect } from 'react';

function CountdownDisplay({ targetDate, label, expiredMessage, variant = 'boxes', size = 'md', bgColor, textColor, labelColor }: CountdownElementProps) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const diff = Math.max(0, new Date(targetDate).getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  const expired = diff <= 0;

  const sizeMap = { sm: { num: 'text-xl', lbl: 'text-[10px]', gap: 'gap-2', pad: 'p-2', title: 'text-xs' }, md: { num: 'text-3xl', lbl: 'text-xs', gap: 'gap-3', pad: 'p-3', title: 'text-sm' }, lg: { num: 'text-5xl', lbl: 'text-sm', gap: 'gap-4', pad: 'p-4', title: 'text-base' } };
  const s = sizeMap[size];
  const bg = bgColor || '#1e293b';
  const tc = textColor || '#ffffff';
  const lc = labelColor || '#94a3b8';

  if (expired) return <div className="text-center py-4" style={{ color: lc }}><p className={s.title}>{expiredMessage || 'Expirado!'}</p></div>;

  const units = [{ v: days, l: 'Dias' }, { v: hours, l: 'Horas' }, { v: minutes, l: 'Min' }, { v: seconds, l: 'Seg' }];

  if (variant === 'inline') {
    return (
      <div className="text-center space-y-1">
        {label && <p className={s.title} style={{ color: lc }}>{label}</p>}
        <p className={`${s.num} font-mono font-bold`} style={{ color: tc }}>
          {String(days).padStart(2,'0')}:{String(hours).padStart(2,'0')}:{String(minutes).padStart(2,'0')}:{String(seconds).padStart(2,'0')}
        </p>
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className="text-center space-y-2">
        {label && <p className={s.title} style={{ color: lc }}>{label}</p>}
        <div className={`flex justify-center ${s.gap}`}>
          {units.map(u => <div key={u.l} className="text-center"><span className={`${s.num} font-bold`} style={{ color: tc }}>{u.v}</span><span className={`${s.lbl} ml-1`} style={{ color: lc }}>{u.l}</span></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="text-center space-y-3">
      {label && <p className={s.title + ' font-medium'} style={{ color: lc }}>{label}</p>}
      <div className={`flex justify-center ${s.gap}`}>
        {units.map(u => (
          <div key={u.l} className={`${s.pad} rounded-lg min-w-[60px] text-center`} style={{ backgroundColor: bg }}>
            <div className={`${s.num} font-bold font-mono leading-none`} style={{ color: tc }}>{String(u.v).padStart(2,'0')}</div>
            <div className={`${s.lbl} mt-1 uppercase tracking-wider`} style={{ color: lc }}>{u.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export const ELEMENT_TYPES = [
  { type: 'heading', label: 'Título', icon: Heading },
  { type: 'text', label: 'Texto', icon: Type },
  { type: 'image', label: 'Imagem', icon: ImageIcon },
  { type: 'button', label: 'Botão', icon: MousePointer },
  { type: 'divider', label: 'Separador', icon: Minus },
  { type: 'spacer', label: 'Espaçador', icon: MoveVertical },
  { type: 'icon', label: 'Ícone', icon: Sparkles },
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

export function createDefaultElement(type: string): PageElement {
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
    columns: { layout: '50-50', columns: [{ elements: [] }, { elements: [] }], gap: 16 },
    whatsapp: { phone: '', message: 'Olá! Gostaria de saber mais informações.', label: 'Fale connosco', position: 'floating-right', size: 56, bgColor: '#25D366' },
    countdown: { targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), label: 'Oferta termina em:', expiredMessage: 'Oferta expirada!', variant: 'boxes', size: 'md', bgColor: '', textColor: '', labelColor: '' },
    list: { items: ['Item 1', 'Item 2', 'Item 3'], style: 'bullet', fontSize: 16, gap: 8 },
    badge: { text: 'Novo', bgColor: '#3b82f6', textColor: '#ffffff', borderRadius: 999, size: 'md', align: 'center' },
    'social-icons': { links: [{ platform: 'facebook', url: '#' }, { platform: 'instagram', url: '#' }, { platform: 'twitter', url: '#' }], size: 24, align: 'center', gap: 12 },
    map: { address: 'Lisboa, Portugal', height: 300, zoom: 14 },
    'html-embed': { code: '<div style="padding:20px;text-align:center;color:#999;">Código HTML personalizado</div>', height: 200 },
  };
  return { id, type: type as any, props: defaults[type] || {} };
}

interface Props {
  content: BlankContent;
  sectionId: string;
  onUpdate?: (content: BlankContent) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
}

const ELEMENT_SHADOW_MAP: Record<string, string> = {
  none: 'none',
  sm: '0 1px 3px rgba(0,0,0,0.1)',
  md: '0 4px 12px rgba(0,0,0,0.1)',
  lg: '0 10px 30px rgba(0,0,0,0.12)',
  xl: '0 20px 50px rgba(0,0,0,0.15)',
};

function getElementWrapperStyle(elStyle?: ElementStyle): React.CSSProperties {
  if (!elStyle) return {};
  const s: React.CSSProperties = {
    marginTop: elStyle.marginTop ? `${elStyle.marginTop}px` : undefined,
    marginBottom: elStyle.marginBottom ? `${elStyle.marginBottom}px` : undefined,
    padding: elStyle.padding ? `${elStyle.padding}px` : undefined,
    width: elStyle.width || undefined,
    backgroundColor: elStyle.backgroundColor || undefined,
  };

  // Gradient overrides bg
  if (elStyle.gradientFrom || elStyle.gradientTo) {
    s.background = `linear-gradient(${elStyle.gradientDirection ?? 135}deg, ${elStyle.gradientFrom || 'transparent'}, ${elStyle.gradientTo || 'transparent'})`;
  }

  // Borders
  if (elStyle.borderStyle && elStyle.borderStyle !== 'none') {
    s.borderStyle = elStyle.borderStyle;
    s.borderWidth = elStyle.borderWidth ?? 1;
    s.borderColor = elStyle.borderColor || '#e5e7eb';
  }
  if (elStyle.borderRadiusTL || elStyle.borderRadiusTR || elStyle.borderRadiusBL || elStyle.borderRadiusBR) {
    s.borderRadius = `${elStyle.borderRadiusTL ?? 0}px ${elStyle.borderRadiusTR ?? 0}px ${elStyle.borderRadiusBR ?? 0}px ${elStyle.borderRadiusBL ?? 0}px`;
  }

  // Shadow
  if (elStyle.shadow && elStyle.shadow !== 'none') {
    const base = ELEMENT_SHADOW_MAP[elStyle.shadow] || 'none';
    if (elStyle.shadowColor) {
      s.boxShadow = base.replace(/rgba\([^)]+\)/g, elStyle.shadowColor + '40');
    } else {
      s.boxShadow = base;
    }
  }

  // z-index
  if (elStyle.zIndex !== undefined && elStyle.zIndex !== 0) {
    s.zIndex = elStyle.zIndex;
    s.position = 'relative';
  }

  // Transform
  const transforms: string[] = [];
  if (elStyle.rotation) transforms.push(`rotate(${elStyle.rotation}deg)`);
  if (elStyle.scale && elStyle.scale !== 1) transforms.push(`scale(${elStyle.scale})`);
  if (transforms.length > 0) s.transform = transforms.join(' ');

  // Transition for hover
  if (elStyle.hoverBgColor || (elStyle.hoverScale && elStyle.hoverScale !== 1)) {
    s.transition = 'all 0.2s ease';
  }

  return s;
}

function getMobileClassName(elStyle?: ElementStyle): string {
  if (!elStyle) return '';
  return elStyle.mobileHidden ? 'el-mobile-hidden' : '';
}

function MobileStyleTag({ elementId, elStyle }: { elementId: string; elStyle?: ElementStyle }) {
  if (!elStyle) return null;
  const rules: string[] = [];
  if (elStyle.mobileFontSize) rules.push(`font-size: ${elStyle.mobileFontSize}px !important`);
  if (elStyle.mobileWidth) rules.push(`width: ${elStyle.mobileWidth} !important`);
  // Hover styles
  const hoverRules: string[] = [];
  if (elStyle.hoverBgColor) hoverRules.push(`background-color: ${elStyle.hoverBgColor} !important`);
  if (elStyle.hoverScale && elStyle.hoverScale !== 1) hoverRules.push(`transform: scale(${elStyle.hoverScale}) !important`);
  const hoverCss = hoverRules.length > 0
    ? `[data-el-id="${elementId}"]:hover { ${hoverRules.join('; ')} }`
    : '';
  if (rules.length === 0 && !hoverCss) return null;
  const mediaCss = rules.length > 0 ? `@media (max-width: 767px) { [data-el-id="${elementId}"] { ${rules.join('; ')} } }` : '';
  return <style>{`${mediaCss} ${hoverCss}`}</style>;
}

export function RenderElement({ element, onUpdate, isEditing, isSelected, onSelect }: {
  element: PageElement;
  onUpdate?: (props: Record<string, any>) => void;
  isEditing: boolean;
  isSelected: boolean;
  onSelect?: () => void;
}) {
  const p = element.props;
  const mobileClass = getMobileClassName(element.elementStyle);

  const wrapperClickCapture = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.();
  };

  const selectionRing = isSelected ? 'ring-2 ring-primary/40 ring-offset-1' : '';
  const hoverRing = isEditing && !isSelected ? 'hover:ring-1 hover:ring-primary/20' : '';

  switch (element.type) {
    case 'heading': {
      const hp = p as HeadingElementProps;
      const Tag = hp.level || 'h2';
      const sizes: Record<string, string> = { h1: 'text-4xl md:text-5xl', h2: 'text-3xl md:text-4xl', h3: 'text-2xl md:text-3xl', h4: 'text-xl md:text-2xl' };
      const customSize = hp.fontSize ? { fontSize: `${hp.fontSize}px` } : {};
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ textAlign: hp.align || 'center', ...getElementWrapperStyle(element.elementStyle) }}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          {isEditing && onUpdate ? (
            <InlineEditable value={hp.text} onChange={(v) => onUpdate({ ...p, text: v })} as={Tag} className={`${sizes[Tag]} font-bold`} style={{ color: hp.color, fontFamily: 'var(--theme-font-display, inherit)', ...customSize }} />
          ) : (
            <Tag className={`${sizes[Tag]} font-bold`} style={{ color: hp.color, fontFamily: 'var(--theme-font-display, inherit)', ...customSize }}>{hp.text}</Tag>
          )}
        </div>
      );
    }

    case 'text': {
      const tp = p as TextElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ textAlign: tp.align || 'left', ...getElementWrapperStyle(element.elementStyle) }}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          {isEditing && onUpdate ? (
            <InlineEditable value={tp.text} onChange={(v) => onUpdate({ ...p, text: v })} as="p" multiline className="text-base" style={{ fontSize: tp.fontSize, fontWeight: tp.fontWeight, color: tp.color }} />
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
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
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
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ textAlign: bp.align || 'center', ...getElementWrapperStyle(element.elementStyle) }}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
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
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`py-2 rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <hr style={{ borderStyle: dp.style || 'solid', borderColor: dp.color || 'hsl(var(--border))', borderWidth: 0, borderTopWidth: dp.thickness || 1 }} />
        </div>
      );
    }

    case 'spacer': {
      const sp = p as SpacerElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass} ${isEditing ? 'border border-dashed border-border/50 bg-muted/10' : ''}`} style={{ height: sp.height || 40, ...getElementWrapperStyle(element.elementStyle) }}>
          {isEditing && <div className="flex items-center justify-center h-full text-[10px] text-muted-foreground">{sp.height || 40}px</div>}
        </div>
      );
    }

    case 'icon': {
      const iconP = p as IconElementProps;
      const LucideIcon = (Icons as any)[iconP.icon] || Icons.Star;
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ textAlign: iconP.align || 'center', ...getElementWrapperStyle(element.elementStyle) }}>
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
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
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

    case 'columns': {
      const cp = p as ColumnsElementProps;
      const widths = getColumnWidths(cp.layout);
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <div className="flex flex-wrap md:flex-nowrap gap-4" style={{ gap: cp.gap || 16 }}>
            {cp.columns.map((col, ci) => (
              <div
                key={ci}
                className={`w-full md:w-auto ${isEditing ? 'min-h-[60px] border border-dashed border-border/40 rounded-lg p-2' : ''}`}
                style={{ width: undefined, flex: `0 0 ${widths[ci]}` }}
              >
                {col.elements.length === 0 && isEditing && (
                  <div className="flex items-center justify-center h-full text-[10px] text-muted-foreground">
                    Coluna {ci + 1}
                  </div>
                )}
                {col.elements.map((el) => (
                  <div key={el.id} className="mb-2">
                    <RenderElement element={el} isEditing={isEditing} isSelected={false} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'whatsapp': {
      const wp = p as WhatsAppElementProps;
      const whatsappUrl = wp.phone
        ? `https://wa.me/${wp.phone.replace(/\D/g, '')}${wp.message ? `?text=${encodeURIComponent(wp.message)}` : ''}`
        : '#';
      const isFloating = wp.position === 'floating-right' || wp.position === 'floating-left';
      const floatingStyle: React.CSSProperties = isFloating ? {
        position: isEditing ? 'relative' : 'fixed',
        bottom: isEditing ? undefined : 24,
        [wp.position === 'floating-left' ? 'left' : 'right']: isEditing ? undefined : 24,
        zIndex: 9999,
      } : {};

      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ ...getElementWrapperStyle(element.elementStyle), ...floatingStyle }}>
          <a
            href={isEditing ? undefined : whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: wp.bgColor || '#25D366',
              color: '#fff',
              padding: wp.label ? '12px 24px 12px 16px' : '0',
              width: wp.label ? undefined : wp.size || 56,
              height: wp.size || 56,
              justifyContent: 'center',
              fontSize: '15px',
              fontWeight: 500,
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 24, height: 24, flexShrink: 0 }}>
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            {wp.label && <span>{wp.label}</span>}
          </a>
          {isEditing && !wp.phone && (
            <p className="text-[10px] text-muted-foreground mt-1 text-center">Configure o número no painel lateral</p>
          )}
        </div>
      );
    }

    case 'countdown': {
      const cd = p as CountdownElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <CountdownDisplay {...cd} />
        </div>
      );
    }

    case 'list': {
      const lp = p as ListElementProps;
      const ListIcon = lp.icon ? ((Icons as any)[lp.icon] || Icons.Check) : Icons.Check;
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          <ul className={`space-y-${Math.round((lp.gap || 8) / 4)}`} style={{ listStyle: lp.style === 'numbered' ? 'decimal' : 'none', paddingLeft: lp.style === 'numbered' ? '1.5em' : 0, fontSize: lp.fontSize || 16, color: lp.textColor }}>
            {(lp.items || []).map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                {lp.style !== 'numbered' && (
                  lp.style === 'icon'
                    ? <ListIcon className="h-4 w-4 mt-1 shrink-0" style={{ color: lp.iconColor || 'hsl(var(--theme-primary))' }} />
                    : <span className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: lp.iconColor || 'currentColor' }} />
                )}
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case 'badge': {
      const bp = p as BadgeElementProps;
      const sizeClass = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5' };
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ textAlign: bp.align || 'center', ...getElementWrapperStyle(element.elementStyle) }}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          <span className={`inline-block font-medium ${sizeClass[bp.size || 'md']}`} style={{ backgroundColor: bp.bgColor || '#3b82f6', color: bp.textColor || '#fff', borderRadius: bp.borderRadius ?? 999 }}>
            {bp.text}
          </span>
        </div>
      );
    }

    case 'social-icons': {
      const sp = p as SocialIconsElementProps;
      const SOCIAL_ICONS: Record<string, any> = {
        facebook: Icons.Facebook,
        instagram: Icons.Instagram,
        twitter: Icons.Twitter,
        linkedin: Icons.Linkedin,
        youtube: Icons.Youtube,
        github: Icons.Github,
        mail: Icons.Mail,
        globe: Icons.Globe,
      };
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={{ textAlign: sp.align || 'center', ...getElementWrapperStyle(element.elementStyle) }}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          <div className="inline-flex items-center" style={{ gap: sp.gap || 12 }}>
            {(sp.links || []).map((link, i) => {
              const SIcon = SOCIAL_ICONS[link.platform] || Icons.Link;
              return (
                <a key={i} href={isEditing ? undefined : link.url} target="_blank" rel="noopener noreferrer" className="hover:opacity-70 transition-opacity">
                  <SIcon style={{ width: sp.size || 24, height: sp.size || 24, color: sp.color || 'currentColor' }} />
                </a>
              );
            })}
          </div>
        </div>
      );
    }

    case 'map': {
      const mp = p as MapElementProps;
      const mapSrc = mp.address ? `https://maps.google.com/maps?q=${encodeURIComponent(mp.address)}&z=${mp.zoom || 14}&output=embed` : '';
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          {mp.address ? (
            <iframe src={mapSrc} className="w-full rounded-lg border-0" style={{ height: mp.height || 300 }} allowFullScreen loading="lazy" />
          ) : (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg bg-muted/30 text-muted-foreground text-sm gap-2" style={{ height: mp.height || 300 }}>
              <MapPin className="h-8 w-8" />
              <span>Configure o endereço no painel lateral</span>
            </div>
          )}
        </div>
      );
    }

    case 'html-embed': {
      const hp = p as HtmlEmbedElementProps;
      return (
        <div onClickCapture={wrapperClickCapture} data-el-id={element.id} className={`rounded-md transition-all ${selectionRing} ${hoverRing} ${mobileClass}`} style={getElementWrapperStyle(element.elementStyle)}>
          <MobileStyleTag elementId={element.id} elStyle={element.elementStyle} />
          {isEditing ? (
            <div className="border border-dashed border-border rounded-lg bg-muted/10 p-4 text-center text-xs text-muted-foreground" style={{ minHeight: hp.height || 200 }}>
              <Code className="h-6 w-6 mx-auto mb-2" />
              <p>HTML Personalizado</p>
              <p className="text-[10px] mt-1">Pré-visualização disponível na publicação</p>
            </div>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: hp.code || '' }} style={{ minHeight: hp.height || 200 }} />
          )}
        </div>
      );
    }

    default:
      return null;
  }
}

export function SortableElement({ element, onUpdate, isEditing, isSelected, onSelect, onDelete }: {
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
            className="drag-handle flex-shrink-0 mt-1 cursor-grab active:cursor-grabbing p-1 rounded text-muted-foreground/40 hover:text-muted-foreground transition-colors opacity-0 group-hover:opacity-100"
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

export function BlankSection({ content, sectionId, onUpdate, selectedElementId, onSelectElement }: Props) {
  const isEditing = !!onUpdate;

  const { setNodeRef } = useDroppable({ id: `blank-section-${sectionId}` });

  const updateElementProps = (elId: string, props: Record<string, any>) => {
    onUpdate?.({
      ...content,
      elements: content.elements.map((el) => el.id === elId ? { ...el, props } : el),
    });
  };

  const updateElementStyle = (elId: string, elementStyle: ElementStyle) => {
    onUpdate?.({
      ...content,
      elements: content.elements.map((el) => el.id === elId ? { ...el, elementStyle } : el),
    });
  };

  const deleteElement = (elId: string) => {
    onUpdate?.({ ...content, elements: content.elements.filter((el) => el.id !== elId) });
    if (selectedElementId === elId) onSelectElement?.(null);
  };

  return (
    <section
      ref={isEditing ? setNodeRef : undefined}
      className={`py-12 px-6 ${isEditing ? 'min-h-[120px]' : ''}`}
      style={{ minHeight: content.minHeight || 200 }}
      onClick={() => onSelectElement?.(null)}
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {isEditing ? (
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
        ) : (
          content.elements.map((el) => (
            <div key={el.id}>
              <RenderElement element={el} isEditing={false} isSelected={false} />
            </div>
          ))
        )}

        {isEditing && content.elements.length === 0 && (
          <div className="flex items-center justify-center py-8 border-2 border-dashed border-border/30 rounded-lg text-sm text-muted-foreground">
            <Plus className="h-4 w-4 mr-2" />
            Adicione elementos no painel lateral ou arraste de outra secção
          </div>
        )}
      </div>
    </section>
  );
}
