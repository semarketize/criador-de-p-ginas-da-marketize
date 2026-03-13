

# Plan: Adicionar controles de tipografia às 6 seções restantes

## Contexto

Hero, CTA e Features já têm a secção colapsável "Personalizar Tipografia" com `TextStyleControls`. Os tipos em `editor.ts` já têm `titleStyle?` e `subtitleStyle?` na maioria dos content types. Falta adicionar os controles nos painéis de propriedades e aplicar os estilos dinâmicos nos renderers das 6 seções restantes.

## Alterações

### 1. Tipos (`types/editor.ts`)
- `FooterContent`: adicionar `titleStyle?: TextStyle` e `descriptionStyle?: TextStyle`
- `TestimonialsContent`: já tem `titleStyle` — OK

### 2. Painéis de propriedades (6 ficheiros)
Adicionar a secção colapsável "Personalizar Tipografia" com `TextStyleControls` ao final de cada painel, seguindo o mesmo padrão do `HeroProperties`:

| Ficheiro | Controles |
|----------|-----------|
| `TestimonialsProperties.tsx` | Título |
| `FaqProperties.tsx` | Título + Subtítulo |
| `PricingProperties.tsx` | Título + Subtítulo |
| `ContactProperties.tsx` | Título + Subtítulo + Botão (cor fundo/texto, raio) |
| `StatsProperties.tsx` | Título + Subtítulo |
| `FooterProperties.tsx` | Nome empresa + Descrição |

### 3. Renderers de seções (6 ficheiros)
Aplicar os estilos dinâmicos (`color`, `fontSize`, `textAlign`) nos elementos de título/subtítulo via `style` prop:

| Ficheiro | Elementos estilizados |
|----------|----------------------|
| `TestimonialsSection.tsx` | Título (h2) |
| `FaqSection.tsx` | Título (h2) + Subtítulo (p) |
| `PricingSection.tsx` | Título (h2) + Subtítulo (p) |
| `ContactSection.tsx` | Título (h2) + Subtítulo (p) + Botão |
| `StatsSection.tsx` | Título (h2) + Subtítulo (p) |
| `FooterSection.tsx` | Nome empresa (h3) + Descrição (p) |

### Padrão de aplicação de estilos (exemplo)
```tsx
// No renderer, aplicar estilo dinâmico:
const titleDynamic = {
  color: content.titleStyle?.color,
  fontSize: content.titleStyle?.fontSize ? `${content.titleStyle.fontSize}px` : undefined,
  textAlign: content.titleStyle?.align,
};
// Merge com style existente no elemento
```

### Ficheiros modificados: 13
- `src/types/editor.ts` (1 mudança pequena)
- 6 Properties files
- 6 Section renderer files

