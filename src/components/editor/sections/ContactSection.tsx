import { ContactContent } from '@/types/editor';
import { Mail, Send } from 'lucide-react';
import { InlineEditable } from '../InlineEditable';
import { CSSProperties, useState, FormEvent } from 'react';
import { sectionBgStyle } from '@/lib/sectionBg';
import { usePublicPageId } from '@/contexts/PublicPageContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Props {
  content: ContactContent;
  onUpdate?: (content: ContactContent) => void;
}


export function ContactSection({ content, onUpdate }: Props) {
  const pageId = usePublicPageId();
  const isEditor = !!onUpdate;
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = <K extends keyof ContactContent>(key: K, value: ContactContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const baseStyle = sectionBgStyle(content);

  const titleDynamic: CSSProperties = {
    fontFamily: 'var(--theme-font-display, inherit)',
    color: content.titleStyle?.color || undefined,
    fontSize: content.titleStyle?.fontSize ? `${content.titleStyle.fontSize}px` : undefined,
    textAlign: content.titleStyle?.align || undefined,
    fontWeight: content.titleStyle?.fontWeight || undefined,
  };

  const subtitleDynamic: CSSProperties = {
    fontFamily: 'var(--theme-font-body, inherit)',
    color: content.subtitleStyle?.color || undefined,
    fontSize: content.subtitleStyle?.fontSize ? `${content.subtitleStyle.fontSize}px` : undefined,
    textAlign: content.subtitleStyle?.align || undefined,
    fontWeight: content.subtitleStyle?.fontWeight || undefined,
  };

  const btnStyle: CSSProperties = {
    background: content.buttonStyle?.bgColor || 'hsl(var(--theme-primary))',
    color: content.buttonStyle?.textColor || 'hsl(var(--theme-primary-fg))',
    borderRadius: content.buttonStyle?.borderRadius != null ? `${content.buttonStyle.borderRadius}px` : undefined,
  };

  const title = onUpdate ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" style={titleDynamic} />
  ) : <h2 style={titleDynamic}>{content.title}</h2>;

  const subtitle = onUpdate ? (
    <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" style={subtitleDynamic} multiline />
  ) : <p style={subtitleDynamic}>{content.subtitle}</p>;

  const btnText = onUpdate ? (
    <InlineEditable value={content.buttonText} onChange={(v) => set('buttonText', v)} as="span" />
  ) : <>{content.buttonText}</>;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isEditor || submitting || !pageId) return;
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const data: Record<string, string> = {};
    fd.forEach((v, k) => { if (typeof v === 'string') data[k] = v; });
    setSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke('submit-form', {
        body: { page_id: pageId, data, referrer: document.referrer || null },
      });
      if (error) throw error;
      setSubmitted(true);
      formEl.reset();
      toast.success('Mensagem enviada!');
    } catch (err) {
      toast.error('Não foi possível enviar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderFields = () => (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {content.fields.map((field, i) => {
        const name = (field.label || `field_${i}`).toLowerCase().replace(/[^a-z0-9_]+/g, '_').slice(0, 60) || `field_${i}`;
        return (
          <div key={i}>
            <label className="block text-sm font-medium mb-1.5" style={{ fontFamily: 'var(--theme-font-body, inherit)' }}>
              {field.label} {field.required && <span style={{ color: 'hsl(var(--theme-primary))' }}>*</span>}
            </label>
            {field.type === 'textarea' ? (
              <textarea name={name} required={field.required} className="w-full px-4 py-3 border border-border rounded-lg bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20" rows={4} placeholder={field.label} />
            ) : (
              <input name={name} type={field.type} required={field.required} className="w-full px-4 py-3 border border-border rounded-lg bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder={field.label} />
            )}
          </div>
        );
      })}
      {/* Honeypot */}
      <input type="text" name="_hp_field" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} aria-hidden="true" />
      <button type="submit" disabled={submitting || submitted} className="inline-flex items-center justify-center gap-2 h-11 px-8 text-sm font-medium rounded-lg transition-colors hover:opacity-90 w-full disabled:opacity-60" style={btnStyle}>
        <Send className="h-4 w-4" />
        {submitted ? 'Enviado' : submitting ? 'A enviar…' : btnText}
      </button>
    </form>
  );


  switch (content.variant) {
    case 'split':
      return (
        <section className="py-20 px-6" style={baseStyle}>
          <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <div>
              <div className="text-3xl md:text-4xl font-bold">{title}</div>
              <div className="mt-4 opacity-70 text-lg">{subtitle}</div>
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3 text-sm opacity-60">
                  <Mail className="h-5 w-5" style={{ color: 'hsl(var(--theme-primary))' }} />
                  <span>info@exemplo.com</span>
                </div>
              </div>
            </div>
            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">{renderFields()}</div>
          </div>
        </section>
      );

    case 'card':
      return (
        <section className="py-20 px-6" style={baseStyle}>
          <div className="mx-auto max-w-lg">
            <div className="bg-card border border-border rounded-2xl p-10 shadow-lg">
              <div className="text-center mb-8">
                <div className="w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-4" style={{ background: 'hsl(var(--theme-primary) / 0.1)' }}>
                  <Mail className="h-6 w-6" style={{ color: 'hsl(var(--theme-primary))' }} />
                </div>
                <div className="text-2xl font-bold">{title}</div>
                <div className="mt-2 opacity-70 text-sm">{subtitle}</div>
              </div>
              {renderFields()}
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-16 px-6" style={baseStyle}>
          <div className="mx-auto max-w-md">
            <div className="text-2xl font-bold text-center">{title}</div>
            <div className="mt-2 opacity-70 text-center text-sm">{subtitle}</div>
            <div className="mt-8">{renderFields()}</div>
          </div>
        </section>
      );

    case 'simple':
    default:
      return (
        <section className="py-20 px-6" style={baseStyle}>
          <div className="mx-auto max-w-2xl">
            <div className="text-center mb-10">
              <div className="text-3xl md:text-4xl font-bold">{title}</div>
              <div className="mt-4 opacity-70 text-lg">{subtitle}</div>
            </div>
            {renderFields()}
          </div>
        </section>
      );
  }
}
