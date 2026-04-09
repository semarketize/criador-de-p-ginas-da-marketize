

## Problem

Template sections (footer, hero, CTA, etc.) have hardcoded Tailwind classes for colors (e.g. `bg-foreground text-background` on footer) that cannot be overridden by the user. The `SectionStyle.backgroundColor` from the style panel is applied on the wrapper div but gets overridden by the inner component's own classes.

The user wants **full customization freedom** on all sections, including:
1. Background color, text color, link color on every template section
2. The ability to rearrange built-in items (links, social links, feature items, etc.)

## Plan

### 1. Add `bgColor`, `textColor`, and `linkColor` to all template content types

Add optional color properties to `FooterContent`, `NavbarContent`, `HeroContent`, `FeaturesContent`, `CtaContent`, `TestimonialsContent`, `FaqContent`, `PricingContent`, `ContactContent`, `StatsContent`, and `LogoBarContent` in `src/types/editor.ts`:

```ts
bgColor?: string;
textColor?: string;
linkColor?: string;
```

(Some like Navbar already have `bgColor`/`linkColor` — skip those.)

### 2. Update each section component to use dynamic colors

For each section in `src/components/editor/sections/`:

- Replace hardcoded background classes (`bg-foreground`, `bg-muted/30`, etc.) with inline `style={{ backgroundColor: content.bgColor || <default> }}`
- Replace hardcoded text color classes with `style={{ color: content.textColor || <default> }}`
- Apply `linkColor` to link elements

**FooterSection.tsx** example: instead of `className="bg-foreground text-background"`, use `style={{ backgroundColor: content.bgColor || 'hsl(var(--foreground))', color: content.textColor || 'hsl(var(--background))' }}`.

Same pattern for all other template sections.

### 3. Add color controls to each section's style panel

Update the style panels to include `ColorControl` for `bgColor`, `textColor`, and `linkColor`:

- **FooterStylePanel.tsx** — add bg, text, and link color controls
- **HeroStylePanel.tsx** — add bg and text color controls
- **FeaturesStylePanel.tsx** — already has some item colors; add section bg/text
- **CtaStylePanel.tsx** — add bg and text color
- **TestimonialsStylePanel.tsx** — add bg and text color
- **FaqStylePanel.tsx** — add bg and text color
- **PricingStylePanel.tsx** — add bg and text color
- **ContactStylePanel.tsx** — add bg and text color
- **StatsStylePanel.tsx** — add bg and text color

### 4. Drag-and-drop reordering for built-in items

Add drag-and-drop reordering in the properties panel for list-based content:

- **FooterProperties.tsx**: links and socialLinks reorderable
- **FeaturesProperties.tsx**: items reorderable
- **FaqProperties.tsx**: items reorderable
- **PricingProperties.tsx**: plans reorderable
- **TestimonialsProperties.tsx**: items reorderable
- **StatsProperties.tsx**: items reorderable
- **NavbarProperties.tsx**: links reorderable

This will use `@dnd-kit/sortable` (already in the project) for drag handles on each item row.

### Technical Details

- Sections that currently hardcode colors via Tailwind classes will switch to inline styles with sensible defaults matching the current look
- The `SectionRenderer` already applies `section.style.backgroundColor` on the wrapper — the inner section color will now also be customizable via `content.bgColor`, giving two layers of control
- All changes are backwards-compatible: existing pages without these new properties will render identically using defaults

### Files to modify
- `src/types/editor.ts` — add color fields to content interfaces
- `src/components/editor/sections/FooterSection.tsx` — dynamic colors
- `src/components/editor/sections/HeroSection.tsx` — dynamic colors
- `src/components/editor/sections/FeaturesSection.tsx` — dynamic colors
- `src/components/editor/sections/CtaSection.tsx` — dynamic colors
- `src/components/editor/sections/TestimonialsSection.tsx` — dynamic colors
- `src/components/editor/sections/FaqSection.tsx` — dynamic colors
- `src/components/editor/sections/PricingSection.tsx` — dynamic colors
- `src/components/editor/sections/ContactSection.tsx` — dynamic colors
- `src/components/editor/sections/StatsSection.tsx` — dynamic colors
- `src/components/editor/properties/FooterStylePanel.tsx` — color controls
- `src/components/editor/properties/HeroStylePanel.tsx` — color controls
- `src/components/editor/properties/FeaturesStylePanel.tsx` — color controls
- `src/components/editor/properties/CtaStylePanel.tsx` — color controls
- `src/components/editor/properties/TestimonialsStylePanel.tsx` — color controls
- `src/components/editor/properties/FaqStylePanel.tsx` — color controls
- `src/components/editor/properties/PricingStylePanel.tsx` — color controls
- `src/components/editor/properties/ContactStylePanel.tsx` — color controls
- `src/components/editor/properties/StatsStylePanel.tsx` — color controls
- `src/components/editor/properties/FooterProperties.tsx` — drag reorder items
- `src/components/editor/properties/FeaturesProperties.tsx` — drag reorder items
- `src/components/editor/properties/FaqProperties.tsx` — drag reorder items
- `src/components/editor/properties/TestimonialsProperties.tsx` — drag reorder items
- `src/components/editor/properties/PricingProperties.tsx` — drag reorder items
- `src/components/editor/properties/StatsProperties.tsx` — drag reorder items
- `src/components/editor/properties/NavbarProperties.tsx` — drag reorder links

