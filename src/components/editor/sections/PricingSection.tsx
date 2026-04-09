import { PricingContent } from '@/types/editor';
import { CheckCircle } from 'lucide-react';
import { InlineEditable } from '../InlineEditable';
import { CSSProperties } from 'react';
import { StaggerItem } from './StaggerItem';

interface Props {
  content: PricingContent;
  onUpdate?: (content: PricingContent) => void;
  staggerDisabled?: boolean;
  staggerDuration?: number;
  staggerDelay?: number;
}

export function PricingSection({ content, onUpdate, staggerDisabled, staggerDuration, staggerDelay }: Props) {
  const set = <K extends keyof PricingContent>(key: K, value: PricingContent[K]) =>
    onUpdate?.({ ...content, [key]: value });

  const updatePlan = (index: number, field: string, value: any) => {
    const plans = [...content.plans];
    plans[index] = { ...plans[index], [field]: value };
    set('plans', plans);
  };

  const sectionStyle: CSSProperties = {
    ...(content.bgColor ? { backgroundColor: content.bgColor } : {}),
    ...(content.textColor ? { color: content.textColor } : {}),
  };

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

  const editableTitle = onUpdate ? (
    <InlineEditable value={content.title} onChange={(v) => set('title', v)} as="h2" className="text-3xl md:text-4xl font-bold" style={titleDynamic} />
  ) : (
    <h2 className="text-3xl md:text-4xl font-bold" style={titleDynamic}>{content.title}</h2>
  );

  const editableSubtitle = onUpdate ? (
    <InlineEditable value={content.subtitle} onChange={(v) => set('subtitle', v)} as="p" className="mt-4 opacity-70 text-lg" style={subtitleDynamic} multiline />
  ) : (
    <p className="mt-4 opacity-70 text-lg" style={subtitleDynamic}>{content.subtitle}</p>
  );

  const renderPlanName = (plan: typeof content.plans[0], i: number) =>
    onUpdate ? <InlineEditable value={plan.name} onChange={(v) => updatePlan(i, 'name', v)} as="span" /> : <>{plan.name}</>;

  const renderPlanDesc = (plan: typeof content.plans[0], i: number) =>
    onUpdate ? <InlineEditable value={plan.description} onChange={(v) => updatePlan(i, 'description', v)} as="span" /> : <>{plan.description}</>;

  const renderPlanPrice = (plan: typeof content.plans[0], i: number) =>
    onUpdate ? <InlineEditable value={plan.price} onChange={(v) => updatePlan(i, 'price', v)} as="span" /> : <>{plan.price}</>;

  switch (content.variant) {
    case 'comparison':
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-5xl">
            <div className="text-center mb-12">{editableTitle}{editableSubtitle}</div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-4 text-left text-sm font-medium opacity-60 border-b border-border">Funcionalidade</th>
                    {content.plans.map((plan, i) => (
                      <th key={i} className={`p-4 text-center border-b border-border ${plan.highlighted ? 'bg-primary/5' : ''}`}>
                        <div className="font-bold text-lg">{renderPlanName(plan, i)}</div>
                        <div className="mt-1"><span className="text-2xl font-bold">€{renderPlanPrice(plan, i)}</span><span className="opacity-60 text-sm">{plan.period}</span></div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const allFeatures = [...new Set(content.plans.flatMap(p => p.features))];
                    return allFeatures.map((feat, fi) => (
                      <tr key={fi} className="border-b border-border">
                        <td className="p-4 text-sm">{feat}</td>
                        {content.plans.map((plan, pi) => (
                          <td key={pi} className={`p-4 text-center ${plan.highlighted ? 'bg-primary/5' : ''}`}>
                            {plan.features.includes(feat) ? <CheckCircle className="h-5 w-5 mx-auto" style={{ color: 'hsl(var(--theme-primary))' }} /> : <span className="opacity-40">—</span>}
                          </td>
                        ))}
                      </tr>
                    ));
                  })()}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="p-4" />
                    {content.plans.map((plan, i) => (
                      <td key={i} className={`p-4 text-center ${plan.highlighted ? 'bg-primary/5' : ''}`}>
                        <a href={plan.ctaLink} className="inline-flex items-center justify-center h-10 px-6 text-sm font-medium rounded-lg transition-colors hover:opacity-90" style={{ background: plan.highlighted ? 'hsl(var(--theme-primary))' : 'transparent', color: plan.highlighted ? 'hsl(var(--theme-primary-fg))' : 'hsl(var(--theme-primary))', border: plan.highlighted ? 'none' : '1px solid hsl(var(--theme-primary))' }}>
                          {plan.ctaText}
                        </a>
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>
      );

    case 'minimal':
      return (
        <section className="py-16 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-4xl text-center">
            {editableTitle}
            {editableSubtitle}
            <div className="mt-10 flex flex-wrap justify-center gap-6">
              {content.plans.map((plan, i) => (
                <StaggerItem key={i} index={i} className={`px-8 py-6 rounded-lg border ${plan.highlighted ? 'border-2' : 'border-border'}`} style={plan.highlighted ? { borderColor: 'hsl(var(--theme-primary))' } : {}} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  <div className="font-semibold text-lg">{renderPlanName(plan, i)}</div>
                  <div className="mt-2"><span className="text-3xl font-bold">€{renderPlanPrice(plan, i)}</span><span className="opacity-60 text-sm">{plan.period}</span></div>
                  <a href={plan.ctaLink} className="mt-4 inline-block text-sm font-medium hover:opacity-80" style={{ color: 'hsl(var(--theme-primary))' }}>{plan.ctaText} →</a>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'gradient':
      return (
        <section className="relative py-20 px-6 overflow-hidden" style={sectionStyle}>
          <div className="absolute inset-0" style={{ background: content.bgColor || 'linear-gradient(135deg, hsl(var(--theme-primary) / 0.05), hsl(var(--theme-primary) / 0.15))' }} />
          <div className="relative mx-auto max-w-6xl">
            <div className="text-center mb-14">{editableTitle}{editableSubtitle}</div>
            <div className={`grid gap-8 ${content.plans.length <= 3 ? `grid-cols-1 md:grid-cols-${content.plans.length}` : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'}`}>
              {content.plans.map((plan, i) => (
                <StaggerItem key={i} index={i} className={`rounded-2xl p-8 card-hover ${plan.highlighted ? 'text-white shadow-xl scale-105' : 'bg-card border border-border shadow-sm'}`} style={plan.highlighted ? { background: 'hsl(var(--theme-primary))' } : {}} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  <h3 className="text-xl font-bold">{renderPlanName(plan, i)}</h3>
                  <p className={`mt-1 text-sm ${plan.highlighted ? 'opacity-80' : 'opacity-60'}`}>{renderPlanDesc(plan, i)}</p>
                  <div className="mt-4"><span className="text-4xl font-bold">€{renderPlanPrice(plan, i)}</span><span className={`text-sm ${plan.highlighted ? 'opacity-70' : 'opacity-60'}`}>{plan.period}</span></div>
                  <ul className="mt-6 space-y-2">
                    {plan.features.map((f, fi) => (<li key={fi} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 shrink-0" />{f}</li>))}
                  </ul>
                  <a href={plan.ctaLink} className={`mt-6 block text-center h-10 leading-10 rounded-lg font-medium text-sm transition-colors ${plan.highlighted ? 'bg-white text-foreground hover:bg-white/90' : 'hover:opacity-90'}`} style={!plan.highlighted ? { background: 'hsl(var(--theme-primary))', color: 'hsl(var(--theme-primary-fg))' } : {}}>
                    {plan.ctaText}
                  </a>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );

    case 'cards':
    default:
      return (
        <section className="py-20 px-6" style={sectionStyle}>
          <div className="mx-auto max-w-6xl">
            <div className="text-center mb-14">{editableTitle}{editableSubtitle}</div>
            <div className={`grid gap-8 ${content.plans.length <= 3 ? `grid-cols-1 md:grid-cols-${content.plans.length}` : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'}`}>
              {content.plans.map((plan, i) => (
                <StaggerItem key={i} index={i} className={`rounded-xl p-8 border card-hover ${plan.highlighted ? 'border-2 shadow-lg relative' : 'border-border shadow-sm'}`} style={plan.highlighted ? { borderColor: 'hsl(var(--theme-primary))' } : {}} disabled={staggerDisabled} duration={staggerDuration} staggerDelay={staggerDelay}>
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-semibold text-white" style={{ background: 'hsl(var(--theme-primary))' }}>Popular</div>
                  )}
                  <h3 className="text-xl font-bold" style={{ fontFamily: 'var(--theme-font-display, inherit)' }}>{renderPlanName(plan, i)}</h3>
                  <p className="mt-1 text-sm opacity-60">{renderPlanDesc(plan, i)}</p>
                  <div className="mt-4"><span className="text-4xl font-bold">€{renderPlanPrice(plan, i)}</span><span className="opacity-60 text-sm">{plan.period}</span></div>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f, fi) => (<li key={fi} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 shrink-0" style={{ color: 'hsl(var(--theme-primary))' }} />{f}</li>))}
                  </ul>
                  <a href={plan.ctaLink} className="mt-8 block text-center h-10 leading-10 rounded-lg font-medium text-sm transition-colors hover:opacity-90" style={{ background: plan.highlighted ? 'hsl(var(--theme-primary))' : 'transparent', color: plan.highlighted ? 'hsl(var(--theme-primary-fg))' : 'hsl(var(--theme-primary))', border: plan.highlighted ? 'none' : '1px solid hsl(var(--theme-primary))' }}>
                    {plan.ctaText}
                  </a>
                </StaggerItem>
              ))}
            </div>
          </div>
        </section>
      );
  }
}
