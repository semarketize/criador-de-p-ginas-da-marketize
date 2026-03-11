

## Mais Variantes Visuais para Cada Secção

### Problema Atual
Cada secção define variantes nos types (e.g. Hero: centered/split/minimal) mas os componentes renderizam sempre o mesmo layout, ignorando a propriedade `variant`.

### Plano

**1. Expandir variantes nos types (`src/types/editor.ts`)**

| Secção | Variantes atuais | Novas variantes |
|--------|-----------------|-----------------|
| Hero | centered, split, minimal | + `video-bg`, `gradient`, `full-image` |
| Features | grid, list, cards | + `icon-left`, `bordered`, `alternating` |
| CTA | banner, card, minimal | + `split-image`, `gradient`, `floating` |
| Testimonials | cards, carousel, simple | + `large-quote`, `minimal`, `grid` |
| FAQ | accordion, two-column | + `cards`, `minimal` |
| Footer | simple, columns, minimal | + `centered`, `dark-gradient` |

**2. Implementar renderização por variante em cada section component**

Cada `*Section.tsx` passa a usar `switch(content.variant)` para renderizar layouts distintos. Exemplos:

- **Hero `gradient`**: fundo com gradiente usando a cor do tema, texto centrado com overlay
- **Hero `full-image`**: imagem de fundo full-width com texto sobreposto e overlay escuro
- **Features `icon-left`**: ícone à esquerda com texto à direita (layout horizontal)
- **Features `bordered`**: cada item com borda e hover effect
- **CTA `split-image`**: metade imagem, metade conteúdo
- **Testimonials `large-quote`**: um testemunho grande em destaque, restantes menores
- **FAQ `cards`**: cada Q&A em card individual em vez de accordion

**3. Atualizar os Properties panels**

Adicionar as novas opções nos `SelectItem` dos seletores de variante em cada `*Properties.tsx`.

**4. Atualizar `createDefaultSection` e `exportHtml.ts`**

Garantir que as novas variantes têm defaults sensatos e que a exportação HTML respeita os layouts.

### Ficheiros a Modificar
1. `src/types/editor.ts` -- expandir union types das variantes
2. `src/components/editor/sections/HeroSection.tsx` -- 6 variantes
3. `src/components/editor/sections/FeaturesSection.tsx` -- 6 variantes
4. `src/components/editor/sections/CtaSection.tsx` -- 6 variantes
5. `src/components/editor/sections/TestimonialsSection.tsx` -- 6 variantes
6. `src/components/editor/sections/FaqSection.tsx` -- 4 variantes
7. `src/components/editor/sections/FooterSection.tsx` -- 5 variantes
8. `src/components/editor/properties/HeroProperties.tsx` -- novas opções
9. `src/components/editor/properties/FeaturesProperties.tsx` -- novas opções
10. `src/components/editor/properties/CtaProperties.tsx` -- novas opções
11. `src/components/editor/properties/TestimonialsProperties.tsx` -- novas opções
12. `src/components/editor/properties/FaqProperties.tsx` -- novas opções
13. `src/components/editor/properties/FooterProperties.tsx` -- novas opções
14. `src/lib/exportHtml.ts` -- suportar novos layouts na exportação

