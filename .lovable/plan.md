

# Melhorias do Editor — Inspirado no Elementor

## Problema atual

O editor tem controles limitados para personalização visual das secções template (navbar, hero, features, etc.). Exemplos concretos:
- **Navbar**: não permite mudar cor dos links, cor de fundo do botão CTA, cor do texto do CTA
- **Hero**: não permite escolher layout em colunas de forma visual, nem personalizar facilmente a composição
- **Todas as secções**: os controles de tipografia estão escondidos num collapsible que muitos utilizadores nem descobrem
- **Galeria de secções**: mostra apenas ícones genéricos, sem pré-visualização do layout

## Plano de implementação (5 fases)

### Fase 1 — Controles de estilo completos para Navbar

Adicionar ao `NavbarProperties.tsx` e `NavbarContent`:
- Cor de fundo da navbar (`bgColor`)
- Cor dos links de navegação (`linkColor`, `linkHoverColor`)
- Estilo do botão CTA: cor de fundo, cor do texto, raio de borda, tamanho da fonte (`ctaStyle`)
- Aplicar estes novos campos no `NavbarSection.tsx`

Alterações: `types/editor.ts` (NavbarContent), `NavbarProperties.tsx`, `NavbarSection.tsx`

### Fase 2 — Controles de estilo completos para todas as secções template

Para cada secção (Features, CTA, Testimonials, FAQ, Footer, Pricing, Contact, Stats), garantir que expõem:
- Cores de todos os textos (título, subtítulo, itens)
- Estilo de botões onde aplicável (bgColor, textColor, borderRadius)
- Cores de cards/itens individuais onde aplicável

Prioridade: Features, CTA e Pricing (as mais usadas).

A tipografia deve ficar **visível por defeito** no painel, não escondida num collapsible — ou pelo menos com o collapsible aberto por defeito e renomeado para "Cores e Tipografia".

Alterações: Todos os ficheiros em `properties/`, respectivas secções em `sections/`

### Fase 3 — Reorganização do painel de propriedades

Inspirado no Elementor, reorganizar as tabs do `PropertiesPanel`:
- **Conteúdo**: textos, links, itens (como está)
- **Estilo**: mover TODOS os controles visuais para cá — cores de texto, cores de botão, tipografia, mais os controles de secção (fundo, sombra, etc.)
- **Avançado**: animações, visibilidade, âncora, CSS class

Atualmente, "Estilo" só tem controles de secção (fundo, padding) e "Conteúdo" mistura textos com tipografia. Separar claramente.

Alterações: `PropertiesPanel.tsx`, criar sub-componentes de estilo por tipo de secção

### Fase 4 — Templates de secção com pré-visualização

Substituir a galeria actual (ícones genéricos) por uma galeria com **miniaturas visuais** de cada variante:
- Ao adicionar uma secção, o utilizador vê 3-6 layouts pré-desenhados por tipo
- Cada miniatura mostra um preview estilizado do layout (pode ser HTML/CSS inline ou imagem)
- Ao clicar, a secção é criada já com o conteúdo e variante seleccionada

Exemplo: ao escolher "Hero", ver thumbnails de "Centrado", "Dividido com imagem", "Gradiente", etc.

Alterações: `SectionGallery.tsx` (expandir para mostrar variantes), criar componente `VariantPicker.tsx`

### Fase 5 — Melhorar o "Melhorar com IA"

Atualmente o botão "Melhorar com IA" só muda texto. Melhorar para:
- Aceitar um prompt do utilizador (ex: "muda as cores para azul e branco")
- Retornar alterações de estilo além de conteúdo
- Atualizar o `improve-section` edge function para processar instruções de estilo

Alterações: `PropertiesPanel.tsx` (campo de prompt), `improve-section/index.ts`

## Ficheiros principais a alterar

| Ficheiro | Fase |
|---|---|
| `src/types/editor.ts` | 1, 2 |
| `src/components/editor/properties/NavbarProperties.tsx` | 1 |
| `src/components/editor/sections/NavbarSection.tsx` | 1 |
| `src/components/editor/properties/FeaturesProperties.tsx` | 2 |
| `src/components/editor/properties/CtaProperties.tsx` | 2 |
| `src/components/editor/properties/PricingProperties.tsx` | 2 |
| Restantes `*Properties.tsx` e `*Section.tsx` | 2 |
| `src/components/editor/PropertiesPanel.tsx` | 3 |
| `src/components/editor/SectionGallery.tsx` | 4 |
| `supabase/functions/improve-section/index.ts` | 5 |

## Ordem de execução recomendada

Começar pelas **Fases 1 e 2** (controles que faltam) porque é o que o utilizador sente mais falta agora. Depois Fase 3 (reorganização UX), Fase 4 (templates visuais) e Fase 5 (IA melhorada).

Posso implementar as fases 1-3 juntas numa primeira iteração, totalizando ~15 ficheiros alterados.

