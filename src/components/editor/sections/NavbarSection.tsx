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

  return (
    <nav className="py-3 px-6" style={content.sticky ? { position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'inherit' } : undefined}>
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
              className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
              onClick={(e) => e.preventDefault()}
            >
              {link.label}
            </a>
          ))}
          {content.ctaText && (
            <a
              href={content.ctaLink || '#'}
              className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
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
              className="block px-3 py-2 text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-muted rounded-md transition-colors"
              onClick={(e) => e.preventDefault()}
            >
              {link.label}
            </a>
          ))}
          {content.ctaText && (
            <a
              href={content.ctaLink || '#'}
              className="block text-center mx-3 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground"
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
