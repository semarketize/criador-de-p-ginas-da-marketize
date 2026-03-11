

## Painel de Propriedades no Lado Direito do Editor

### Problema Atual
A edição é feita apenas inline (contentEditable) sem controles estruturados. Faltam: links em botões, espaçamentos, cores de fundo por secção, adição/remoção de itens (features, FAQ, testimonials), ícones, e controles detalhados de cada elemento.

### Solução
Criar um **painel de propriedades à direita (320px)** que aparece quando uma secção está selecionada, com controles organizados por abas e específicos para cada tipo de secção. Inspirado no Elementor/Great Pages.

---

### Estrutura do Painel

**Componente principal:** `src/components/editor/PropertiesPanel.tsx`
- Renderiza condicionalmente baseado na secção ativa
- Header com nome da secção e botão fechar
- Abas: **Conteúdo** | **Estilo** | **Avançado**

**Painéis por tipo de secção** (dentro de `src/components/editor/properties/`):
- `HeroProperties.tsx`
- `FeaturesProperties.tsx`
- `CtaProperties.tsx`
- `TestimonialsProperties.tsx`
- `FaqProperties.tsx`
- `FooterProperties.tsx`

### Controles por Secção

**Hero:**
- Campos de texto (título, subtítulo) com inputs dedicados
- Texto do botão CTA + campo de URL/link
- Upload de imagem (reutilizar ImageUpload)
- Seletor de variante (centered/split/minimal)
- Padding vertical (slider)
- Cor de fundo da secção

**Features:**
- Título e subtítulo da secção
- Lista de itens com add/remove/reorder
- Cada item: ícone (dropdown com ícones disponíveis), título, descrição
- Seletor de variante (grid/list/cards)
- Número de colunas

**CTA:**
- Título, subtítulo
- Texto do botão + URL do link
- Seletor de variante
- Cor de fundo override

**Testimonials:**
- Título da secção
- Lista de testemunhos com add/remove
- Cada um: quote, autor, cargo, avatar (ImageUpload)
- Seletor de variante

**FAQ:**
- Título, subtítulo
- Lista de itens Q&A com add/remove/reorder
- Seletor de variante (accordion/two-column)

**Footer:**
- Nome da empresa, descrição
- Lista de links com add/remove (label + URL)
- Links sociais com add/remove (plataforma + URL)

### Aba "Estilo" (comum a todas)
- Cor de fundo da secção (color picker ou presets)
- Padding top/bottom (slider)
- Visibilidade da secção (toggle)

### Aba "Avançado"
- CSS classes customizadas (input de texto)
- ID da secção (para links âncora)

### Alterações no Editor.tsx
- Layout passa de `[sidebar | canvas]` para `[sidebar(220px) | canvas(flex) | properties(320px)]`
- PropertiesPanel recebe a secção ativa e callback de update
- Remover a edição inline (contentEditable) dos section renderers — toda a edição passa a ser no painel direito, mantendo o canvas como preview puro

### Alterações nos Types
- Adicionar campos opcionais a cada content type:
  - `backgroundColor?: string`
  - `paddingY?: number`
  - `customClass?: string`
  - `anchorId?: string`

### Ficheiros a Criar
1. `src/components/editor/PropertiesPanel.tsx` — container principal com abas
2. `src/components/editor/properties/HeroProperties.tsx`
3. `src/components/editor/properties/FeaturesProperties.tsx`
4. `src/components/editor/properties/CtaProperties.tsx`
5. `src/components/editor/properties/TestimonialsProperties.tsx`
6. `src/components/editor/properties/FaqProperties.tsx`
7. `src/components/editor/properties/FooterProperties.tsx`
8. `src/components/editor/properties/StyleProperties.tsx` — aba de estilo comum
9. `src/components/editor/properties/AdvancedProperties.tsx` — aba avançado

### Ficheiros a Modificar
1. `src/types/editor.ts` — adicionar campos de estilo
2. `src/pages/Editor.tsx` — layout 3 colunas, wiring do painel
3. `src/components/editor/sections/*.tsx` — remover contentEditable, aplicar estilos dinâmicos (backgroundColor, paddingY)
4. `src/lib/exportHtml.ts` — respeitar novos campos de estilo na exportação

