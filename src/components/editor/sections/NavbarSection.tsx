import { NavbarContent, TextStyle } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface Props {
  content: NavbarContent;
  onUpdate?: (content: NavbarContent) => void;
}

function applyTextStyle(base: React.CSSProperties, style?: TextStyle): React.CSSProperties {
  if (!style) return base;
  return {
    ...base,
    ...(style.color ? { color: style.color } : {}),
    ...(style.fontSize ? { fontSize: `${style.fontSize}px` } : {}),
    ...(style.align ? { textAlign: style.align } : {}),
    ...(style.fontWeight ? { fontWeight: style.fontWeight } : {}),
  };
}

export function NavbarSection({ content, onUpdate }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const set = <K extends keyof NavbarContent>(key: K, value: NavbarContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const navStyle: React.CSSProperties = {
    ...(content.sticky ? { position: 'sticky', top: 0, zIndex: 50 } : {}),
    ...(content.bgColor ? { backgroundColor: content.bgColor } : { backgroundColor: 'inherit' }),
  };

  const linkStyle: React.CSSProperties = {
    ...(content.linkColor ? { color: content.linkColor } : {}),
  };

  const ctaBtnStyle: React.CSSProperties = {
    ...(content.ctaStyle?.bgColor ? { backgroundColor: content.ctaStyle.bgColor } : {}),
    ...(content.ctaStyle?.textColor ? { color: content.ctaStyle.textColor } : {}),
    ...(content.ctaStyle?.borderRadius !== undefined ? { borderRadius: `${content.ctaStyle.borderRadius}px` } : {}),
    ...(content.ctaStyle?.fontSize ? { fontSize: `${content.ctaStyle.fontSize}px` } : {}),
  };

  return (
    <nav className="py-3 px-6" style={navStyle}>
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          {content.logoUrl && (
            <img src={content.logoUrl} alt={content.logo} className="h-8 w-auto object-contain" />
          )}
          <span
            className="font-bold text-lg"
            style={applyTextStyle({}, content.titleStyle)}
          >
            {onUpdate ? (
              <InlineEditable value={content.logo} onChange={(v) => set('logo', v)} as="span" />
            ) : (
              content.logo
            )}
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {content.links.map((link, i) => (
            <a
              key={i}
              href={link.url}
              className="text-sm font-medium transition-colors"
              style={linkStyle}
              onMouseEnter={(e) => {
                if (content.linkHoverColor) (e.target as HTMLElement).style.color = content.linkHoverColor;
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.color = content.linkColor || '';
              }}
              onClick={(e) => e.preventDefault()}
            >
              {link.label}
            </a>
          ))}
          {content.ctaText && (
            <a
              href={content.ctaLink || '#'}
              className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              style={ctaBtnStyle}
              onClick={(e) => e.preventDefault()}
            >
              {content.ctaText}
            </a>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-md hover:bg-muted transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden mt-3 pb-3 border-t border-border pt-3 space-y-2">
          {content.links.map((link, i) => (
            <a
              key={i}
              href={link.url}
              className="block px-3 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
              style={linkStyle}
              onClick={(e) => e.preventDefault()}
            >
              {link.label}
            </a>
          ))}
          {content.ctaText && (
            <a
              href={content.ctaLink || '#'}
              className="block text-center mx-3 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground"
              style={ctaBtnStyle}
              onClick={(e) => e.preventDefault()}
            >
              {content.ctaText}
            </a>
          )}
        </div>
      )}
    </nav>
  );
}
