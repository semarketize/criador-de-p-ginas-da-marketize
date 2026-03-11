import { LogoBarContent } from '@/types/editor';
import { Building2 } from 'lucide-react';
import { InlineEditable } from '../InlineEditable';

interface Props {
  content: LogoBarContent;
  onUpdate?: (content: LogoBarContent) => void;
}

export function LogoBarSection({ content, onUpdate }: Props) {
  const set = <K extends keyof LogoBarContent>(key: K, value: LogoBarContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const editableTitle = content.title ? (
    onUpdate ? (
      <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="p" className="text-center text-sm text-muted-foreground mb-8 uppercase tracking-wider font-medium" style={{ fontFamily: 'var(--theme-font-body, inherit)' }} />
    ) : (
      <p className="text-center text-sm text-muted-foreground mb-8 uppercase tracking-wider font-medium" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>{content.title}</p>
    )
  ) : null;

  const renderLogo = (logo: LogoBarContent['logos'][0], i: number) => (
    <div key={i} className="flex items-center justify-center h-16 px-6">
      {logo.imageUrl ? (
        <img src={logo.imageUrl} alt={logo.name} className="max-h-10 max-w-[120px] object-contain opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0" />
      ) : (
        <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-muted-foreground transition-colors">
          <Building2 className="h-6 w-6" />
          <span className="text-sm font-medium">{logo.name}</span>
        </div>
      )}
    </div>
  );

  switch (content.variant) {
    case 'scroll':
      return (
        <section className="py-12 px-6 overflow-hidden">
          <div className="mx-auto max-w-6xl">
            {editableTitle}
            <div className="flex items-center justify-center gap-12 flex-wrap">
              {content.logos.map((logo, i) => renderLogo(logo, i))}
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-8 px-6 border-y border-border">
          <div className="mx-auto max-w-6xl flex items-center justify-center gap-10 flex-wrap">
            {content.logos.map((logo, i) => renderLogo(logo, i))}
          </div>
        </section>
      );

    case 'grid':
    default:
      return (
        <section className="py-16 px-6 bg-muted/20">
          <div className="mx-auto max-w-6xl">
            {editableTitle && (
              <p className="text-center text-sm text-muted-foreground mb-10 uppercase tracking-wider font-medium" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
                {onUpdate ? <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="span" /> : content.title}
              </p>
            )}
            <div className={`grid gap-4 grid-cols-2 md:grid-cols-${Math.min(content.logos.length, 5)} items-center`}>
              {content.logos.map((logo, i) => (
                <div key={i} className="flex items-center justify-center h-20 bg-card border border-border rounded-lg">
                  {logo.imageUrl ? (
                    <img src={logo.imageUrl} alt={logo.name} className="max-h-10 max-w-[120px] object-contain opacity-60 grayscale" />
                  ) : (
                    <div className="flex items-center gap-2 text-muted-foreground/40">
                      <Building2 className="h-5 w-5" />
                      <span className="text-xs font-medium">{logo.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
  }
}
