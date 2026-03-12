

# Plan: Evolução do Editor para Construtor Visual Intuitivo (Estilo Elementor)

## Diagnóstico Atual

Após análise completa do código, identifiquei as seguintes limitações:

1. **Seções template (Hero, Features, etc.) são rígidas** — só editam campos no painel lateral; não permitem alterar cores de texto, fontes, tamanhos ou espaçamentos individuais
2. **Sem sistema de layout** — não há colunas/grid; tudo é empilhado verticalmente
3. **Background image só por URL** — não há upload direto de imagem de fundo na seção
4. **Elementos sem controles de estilo individuais** — margens, padding, largura, posição não são editáveis por elemento
5. **Seleção de elementos não funciona nas seções template** — clica e nada acontece porque templates não expõem elementos individuais

## Abordagem

Dividir em **3 fases** incrementais. Esta implementação cobre a **Fase 1** — as mudanças de maior impacto.

---

### Fase 1: Liberdade Total de Edição (implementar agora)

#### 1.1 Converter seções template em editáveis por elemento

**Problema**: Seções como Hero e Features têm conteúdo fixo — o utilizador não consegue mudar cor de um texto individual ou reposicionar elementos.

**Solução**: Adicionar controles granulares ao painel de propriedades de cada seção template:
- Cor do título, subtítulo e texto do botão (color pickers inline)
- Tamanho de fonte ajustável por campo (slider)
- Alinhamento individual (left/center/right)
- Espaçamento (margin/padding) por secção

**Ficheiros**: `HeroProperties.tsx`, `FeaturesProperties.tsx`, `CtaProperties.tsx`, `TestimonialsProperties.tsx`, `FaqProperties.tsx`, `PricingProperties.tsx`, `ContactProperties.tsx`, `StatsProperties.tsx`, `FooterProperties.tsx`

**Tipos**: Expandir `HeroContent`, `CtaContent`, etc. com campos opcionais de estilo (`titleColor`, `titleSize`, `subtitleColor`, `subtitleSize`, `ctaRadius`, etc.)

#### 1.2 Upload de imagem de fundo nas seções

**Problema**: Atualmente só aceita URL manual no campo de background image.

**Solução**: Integrar o componente `ImageUpload` (que já existe e usa Storage) no `StyleProperties.tsx`, substituindo o input de URL por upload real com preview.

**Ficheiros**: `StyleProperties.tsx`

#### 1.3 Sistema de colunas na seção em branco

**Problema**: Todos os elementos ficam empilhados verticalmente, sem opção de layout lado a lado.

**Solução**: Adicionar um novo elemento "Colunas" (`columns`) ao `BlankSection`:
- O utilizador escolhe layout: 2 colunas (50/50), 3 colunas (33/33/33), 2 colunas (30/70), etc.
- Cada coluna é um contêiner droppable que aceita elementos
- Drag & drop funciona dentro e entre colunas

**Ficheiros**: `types/editor.ts` (novo `ColumnsElementProps`), `BlankSection.tsx`, `ElementProperties.tsx`, `PropertiesPanel.tsx`

#### 1.4 Controles de estilo por elemento (margin, padding, largura)

**Problema**: Elementos individuais não têm controles de espaçamento.

**Solução**: Adicionar ao `ElementProperties.tsx` uma secção "Estilo" colapsável com:
- Margin top/bottom (slider 0-80px)
- Padding (slider 0-40px)  
- Largura (%, auto)
- Cor de fundo do elemento

**Tipos**: Adicionar `elementStyle?: { marginTop?, marginBottom?, padding?, width?, backgroundColor? }` ao `ElementBase` em `types/editor.ts`

#### 1.5 Melhorar feedback visual de seleção e edição

**Problema**: Clicar em elementos de templates não dá feedback; o utilizador não sabe o que é editável.

**Solução**: 
- Adicionar hover outline azul claro em qualquer texto/botão editável no canvas
- Mostrar tooltip "Clique para editar" ao hover
- Melhorar o ring de seleção com handles visuais nos cantos

**Ficheiros**: `InlineEditable.tsx`, `SectionRenderer.tsx`, `BlankSection.tsx`

---

### Resumo de ficheiros a modificar

| Ficheiro | Mudança |
|----------|---------|
| `types/editor.ts` | Adicionar campos de estilo aos content types; `ColumnsElementProps`; `elementStyle` no `ElementBase` |
| `StyleProperties.tsx` | Substituir input URL por `ImageUpload` para background |
| `HeroProperties.tsx` + outros 8 Properties | Adicionar color pickers, font size sliders, alinhamento |
| `HeroSection.tsx` + outros 8 Sections | Aplicar estilos dinâmicos dos novos campos |
| `ElementProperties.tsx` | Adicionar secção "Estilo" com margin/padding/width/bg |
| `BlankSection.tsx` | Novo elemento "Colunas" com colunas droppable |
| `PropertiesPanel.tsx` | Registrar novo tipo "columns" na lista de elementos |
| `InlineEditable.tsx` | Melhorar hover/focus feedback visual |
| `EditorCanvas.tsx` | Suporte a drag dentro de colunas |

### Fases Futuras (não implementadas agora)

- **Fase 2**: Responsividade por elemento (configurar mobile vs desktop separadamente), gradientes como fundo, efeitos de scroll parallax
- **Fase 3**: Templates de seção pré-desenhados (galeria de layouts), copiar/colar estilos entre elementos, atalhos de teclado

