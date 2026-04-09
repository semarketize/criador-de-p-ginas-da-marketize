import { FooterContent } from '@/types/editor';
import { InlineEditable } from '../InlineEditable';
import { CSSProperties } from 'react';

interface Props {
  content: FooterContent;
  onUpdate?: (content: FooterContent) => void;
}

export function FooterSection({ content, onUpdate }: Props) {
  const set = <K extends keyof FooterContent>(key: K, value: FooterContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const bg = content.bgColor || 'hsl(var(--foreground))';
  const fg = content.textColor || 'hsl(var(--background))';
  const linkClr = content.linkColor || fg;

  const titleDynamic: CSSProperties = {
    color: content.titleStyle?.color || undefined,
    fontSize: content.titleStyle?.fontSize ? `${content.titleStyle.fontSize}px` : undefined,
    textAlign: content.titleStyle?.align || undefined,
    fontWeight: content.titleStyle?.fontWeight || undefined,
  };

  const descDynamic: CSSProperties = {
    color: content.descriptionStyle?.color || undefined,
    fontSize: content.descriptionStyle?.fontSize ? `${content.descriptionStyle.fontSize}px` : undefined,
    textAlign: content.descriptionStyle?.align || undefined,
    fontWeight: content.descriptionStyle?.fontWeight || undefined,
  };

  const companyName = onUpdate ? (
    <InlineEditable value={content.companyName} onChange={(v) => set('companyName', v)} as="span" style={titleDynamic} />
  ) : <span style={titleDynamic}>{content.companyName}</span>;

  const description = onUpdate ? (
    <InlineEditable value={content.description} onChange={(v) => set('description', v)} as="span" style={descDynamic} multiline />
  ) : <span style={descDynamic}>{content.description}</span>;

  const copyright = (
    <div className="mt-8 pt-8 text-center text-xs opacity-50" style={{ borderTopColor: `${fg}20`, borderTopWidth: 1, borderTopStyle: 'solid' }}>
      © {new Date().getFullYear()} {content.companyName}. Todos os direitos reservados.
    </div>
  );

  const sectionStyle: CSSProperties = { backgroundColor: bg, color: fg };
  const linkStyle: CSSProperties = { color: linkClr };

  switch (content.variant) {
    case 'columns':
      return (
        <footer className="py-12 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display text-lg font-bold">{companyName}</h3>
              <p className="mt-2 text-sm opacity-70 max-w-xs">{description}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3 opacity-80">Links</h4>
              <div className="flex flex-col gap-2">
                {content.links.map((link, i) => (
                  <a key={i} href={link.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity" style={linkStyle}>{link.label}</a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3 opacity-80">Redes Sociais</h4>
              <div className="flex flex-col gap-2">
                {content.socialLinks.map((social, i) => (
                  <a key={i} href={social.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity" style={linkStyle}>{social.platform}</a>
                ))}
              </div>
            </div>
          </div>
          {copyright}
        </footer>
      );

    case 'minimal':
      return (
        <footer className="py-8 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm opacity-70">© {new Date().getFullYear()} {companyName}</p>
            <div className="flex gap-6">
              {content.links.map((link, i) => (
                <a key={i} href={link.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity" style={linkStyle}>{link.label}</a>
              ))}
            </div>
          </div>
        </footer>
      );

    case 'centered':
      return (
        <footer className="py-12 px-6 text-center" style={sectionStyle}>
          <div className="mx-auto max-w-3xl">
            <h3 className="font-display text-xl font-bold">{companyName}</h3>
            <p className="mt-2 text-sm opacity-70">{description}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6">
              {content.links.map((link, i) => (
                <a key={i} href={link.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity" style={linkStyle}>{link.label}</a>
              ))}
            </div>
            {copyright}
          </div>
        </footer>
      );

    case 'dark-gradient': {
      const dgBg = content.bgColor || 'linear-gradient(135deg, #111 0%, #1a1a2e 100%)';
      const dgStyle: CSSProperties = {
        background: content.bgColor ? content.bgColor : dgBg,
        color: content.textColor || '#ffffff',
      };
      return (
        <footer className="py-12 px-6" style={dgStyle}>
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-col md:flex-row items-start justify-between gap-8">
              <div>
                <h3 className="font-display text-lg font-bold">{companyName}</h3>
                <p className="mt-2 text-sm opacity-60 max-w-xs">{description}</p>
              </div>
              <div className="flex gap-6">
                {content.links.map((link, i) => (
                  <a key={i} href={link.url} className="text-sm opacity-60 hover:opacity-100 transition-opacity" style={linkStyle}>{link.label}</a>
                ))}
              </div>
            </div>
            <div className="mt-8 pt-8 text-center text-xs opacity-40" style={{ borderTopColor: 'rgba(255,255,255,0.1)', borderTopWidth: 1, borderTopStyle: 'solid' }}>
              © {new Date().getFullYear()} {content.companyName}. Todos os direitos reservados.
            </div>
          </div>
        </footer>
      );
    }

    case 'simple':
    default:
      return (
        <footer className="py-12 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-col md:flex-row items-start justify-between gap-8">
              <div>
                <h3 className="font-display text-lg font-bold">{companyName}</h3>
                <p className="mt-2 text-sm opacity-70 max-w-xs">{description}</p>
              </div>
              <div className="flex gap-6">
                {content.links.map((link, i) => (
                  <a key={i} href={link.url} className="text-sm opacity-70 hover:opacity-100 transition-opacity" style={linkStyle}>{link.label}</a>
                ))}
              </div>
            </div>
            {copyright}
          </div>
        </footer>
      );
  }
}
