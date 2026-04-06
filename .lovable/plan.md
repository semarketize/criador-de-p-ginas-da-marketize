

# Liberdade Total de Edição — Editor Avançado

## Diagnóstico

Atualmente existem **dois mundos separados** no editor:
- **Secções template** (hero, features, etc.): estrutura fixa, só mudam textos e variante. Não se pode adicionar/remover elementos individuais.
- **Secção Blank**: composição livre com 11 tipos de elementos, mas sem herdar layouts profissionais.

O resultado é que o utilizador **ou** tem um layout bonito sem flexibilidade, **ou** tem flexibilidade total mas começa do zero.

## Proposta — 3 Melhorias de Alto Impacto

### 1. Estilos Avançados por Elemento (todos os tipos)

Expandir o `ElementStyle` para incluir controles que hoje só existem ao nível da secção:

- **Bordas**: cor, espessura, estilo (solid/dashed), raio individual por canto
- **Sombras**: presets (none/sm/md/lg/xl) + cor personalizada
- **Gradientes de fundo**: direção + 2 cores
- **Transformações**: rotação, escala
- **Animação de entrada**: fade, slide-up, zoom (reutilizar os da secção)
- **Hover em botões**: cor de fundo hover, escala hover

Isto aplica-se tanto a elementos em Blank sections como aos sub-elementos editáveis das template sections (títulos, botões, imagens).

### 2. Novos Tipos de Elemento

Adicionar elementos que faltam para competir com page builders:

| Elemento | Descrição |
|---|---|
| **Lista** | Bullets/numbered com ícones personalizáveis |
| **Badge/Tag** | Labels pequenos estilizáveis |
| **Social Icons** | Linha de ícones de redes sociais com links |
| **Mapa** | Embed Google Maps por endereço ou coordenadas |
| **Formulário simples** | Nome + email + mensagem (sem backend, link mailto ou webhook) |
| **HTML personalizado** | Bloco de código HTML/embed livre |

### 3. Elementos Livres dentro de Template Sections

Permitir que secções template tenham uma zona de "elementos extras" — o utilizador mantém o layout profissional mas pode adicionar elementos abaixo (ou acima) do conteúdo padrão:

- Cada `SectionContent` ganha um campo opcional `extraElements: PageElement[]`
- No render, os extra elements aparecem após o conteúdo nativo da secção
- No painel de propriedades, aparece um botão "+ Adicionar elemento" no final da tab Conteúdo

---

## Implementação Técnica

### Fase 1 — Estilos avançados por elemento (~6 ficheiros)

**`src/types/editor.ts`** — Expandir `ElementStyle`:
```
borderColor, borderWidth, borderStyle, borderRadiusTL/TR/BL/BR,
shadow (preset), shadowColor, gradient, gradientDirection,
rotation, scale, animation, hoverBgColor, hoverScale
```

**`src/components/editor/properties/ElementStylePanel.tsx`** (novo) — Painel dedicado com collapsibles: Bordas, Sombra, Fundo Avançado, Transformações, Animação, Hover.

**`src/components/editor/properties/ElementProperties.tsx`** — Adicionar tab ou secção para o novo painel de estilos.

**`src/components/editor/sections/BlankSection.tsx`** — Aplicar os novos estilos no `getElementWrapperStyle()` e adicionar classes de animação/hover.

**`src/lib/exportHtml.ts`** — Garantir que os novos estilos são exportados no HTML.

### Fase 2 — Novos tipos de elemento (~4 ficheiros)

**`src/types/editor.ts`** — Adicionar tipos: `list`, `badge`, `social-icons`, `map`, `form`, `html-embed`.

**`src/components/editor/sections/BlankSection.tsx`** — Render de cada novo tipo.

**`src/components/editor/properties/ElementProperties.tsx`** — Controlos para cada novo tipo.

**`src/components/editor/PropertiesPanel.tsx`** — Adicionar ícones na grid de "Adicionar elemento".

### Fase 3 — Extra elements em template sections (~12 ficheiros)

**`src/types/editor.ts`** — Adicionar `extraElements?: PageElement[]` a cada `*Content` interface.

**Cada `*Section.tsx`** (hero, features, cta, etc.) — Renderizar `extraElements` após o conteúdo principal usando `RenderElement`.

**`src/components/editor/PropertiesPanel.tsx`** — Mostrar o botão "+ Adicionar elemento" no final da tab Conteúdo para todas as secções (não apenas blank).

---

## Ficheiros afetados (estimativa)

| Ficheiro | Fase |
|---|---|
| `src/types/editor.ts` | 1, 2, 3 |
| `src/components/editor/properties/ElementStylePanel.tsx` (novo) | 1 |
| `src/components/editor/properties/ElementProperties.tsx` | 1, 2 |
| `src/components/editor/sections/BlankSection.tsx` | 1, 2 |
| `src/components/editor/PropertiesPanel.tsx` | 2, 3 |
| `src/components/editor/sections/HeroSection.tsx` | 3 |
| `src/components/editor/sections/FeaturesSection.tsx` | 3 |
| `src/components/editor/sections/CtaSection.tsx` | 3 |
| `src/components/editor/sections/TestimonialsSection.tsx` | 3 |
| `src/components/editor/sections/FaqSection.tsx` | 3 |
| `src/components/editor/sections/FooterSection.tsx` | 3 |
| `src/components/editor/sections/PricingSection.tsx` | 3 |
| `src/components/editor/sections/ContactSection.tsx` | 3 |
| `src/components/editor/sections/StatsSection.tsx` | 3 |
| `src/lib/exportHtml.ts` | 1 |

## Ordem recomendada

**Fase 1 primeiro** — dá profundidade imediata a todos os elementos existentes. Depois **Fase 3** — maior impacto porque desbloqueia customização nas secções template. **Fase 2** por último — novos elementos são um bónus.

Posso implementar as 3 fases juntas ou uma de cada vez.

