

# Templates de Páginas e Secções com Referência Visual

## Situação Atual

- **Templates de páginas**: Existem apenas 4 templates básicos (Serviço Profissional, Produto Digital, Evento, Negócio Local) sem qualquer referência visual — são simples botões com texto.
- **Galeria de secções**: Já tem mini-previews com blocos geométricos para variantes, mas falta diversidade de variantes e tipos.

## O que vamos construir

### 1. Templates de Páginas com Preview Visual

Expandir de 4 para ~12 templates organizados por categoria, cada um com:
- **Miniatura visual** (mini-preview com blocos, como já existe nas secções)
- **Lista de secções incluídas** visível ao passar o rato
- **Cores e variantes pré-configuradas** (não apenas secções padrão)
- **Categorias**: Serviços, E-commerce, Restauração, Saúde, Educação, Imobiliário, Portfolio, Evento, SaaS, Landing Page, Institucional, Freelancer

Cada template define: secções + variantes específicas + conteúdo contextualizado + tema/paleta.

### 2. Mais Variantes de Secções

Adicionar variantes que faltam:
- **Hero**: `hero-video` (com embed de vídeo), `hero-stats` (com números em destaque)
- **Features**: `alternating` (zig-zag com imagem)
- **Testimonials**: `carousel` (com navegação), `minimal` (só texto)
- **Contact**: `minimal` (simples e compacto)
- **Stats**: `centered` (centrado com destaque)
- **CTA**: `split-image` (com imagem lateral)

### 3. UI de Seleção de Templates Redesenhada

Substituir a lista simples de templates por uma galeria visual com:
- **Grid de cards** com mini-preview de toda a página (stack vertical de mini-secções)
- **Filtro por categoria** (tabs ou chips no topo)
- **Hover** mostra descrição + lista de secções
- **Dialog maior** (max-w-3xl) para acomodar a galeria visual

## Implementação Técnica

### Ficheiro: `src/types/editor.ts`
- Adicionar interface `PageTemplate` com: `id`, `name`, `description`, `category`, `icon`, `sections` (com tipo + variante), `theme`, `previewSections`

### Ficheiro: `src/data/pageTemplates.ts` (novo)
- Array de ~12 templates completos, cada um com secções pré-configuradas com conteúdo real para o nicho (não genérico)
- Categorias definidas como constante

### Ficheiro: `src/components/editor/NewPageDialog.tsx`
- Redesenhar o step `template`:
  - Tabs de categorias no topo
  - Grid 2-3 colunas de cards com mini-preview
  - Cada card mostra stack vertical das secções do template (reutilizando os mini-preview components)
  - Click seleciona e cria a página
- Aumentar dialog para `sm:max-w-3xl`

### Ficheiro: `src/components/editor/PageTemplatePreview.tsx` (novo)
- Componente que renderiza uma miniatura de página inteira: stack vertical dos mini-previews de cada secção do template
- Reutiliza `NavbarPreview`, `HeroPreview`, etc. da SectionGallery (que precisam ser exportados)

### Ficheiro: `src/components/editor/SectionGallery.tsx`
- Exportar os componentes de preview individuais para reutilização
- Adicionar previews para as novas variantes

### Ficheiros de secções (HeroSection, etc.)
- Implementar renderização das novas variantes adicionadas

## Templates Propostos

| Template | Categoria | Secções |
|----------|-----------|---------|
| Consultoria Premium | Serviços | navbar + hero(gradient) + features(cards) + stats + testimonials + cta + faq + footer |
| Clínica de Saúde | Saúde | navbar + hero(split) + features(icon-left) + testimonials + contact(split) + footer |
| Restaurante | Restauração | navbar(minimal) + hero(full-image) + features(grid) + testimonials(simple) + contact + footer |
| Loja Online | E-commerce | navbar + hero(split) + features(cards) + pricing + testimonials + cta(banner) + footer |
| Curso Online | Educação | navbar + hero(gradient) + features(list) + pricing(comparison) + testimonials + faq + footer |
| Portfolio Criativo | Portfolio | navbar(minimal) + hero(minimal) + features(cards) + testimonials(large-quote) + contact + footer(minimal) |
| Imobiliária | Imobiliário | navbar + hero(full-image) + features(bordered) + stats + testimonials + contact(split) + footer(columns) |
| Evento / Conferência | Evento | navbar + hero(gradient) + features(grid) + pricing + faq + cta(floating) + footer |
| SaaS / App | Tecnologia | navbar + hero(split) + logobar + features(cards) + pricing + testimonials + faq + cta + footer |
| Landing Page Simples | Landing | hero(centered) + features(grid) + cta(banner) + footer(simple) |
| Freelancer | Freelancer | navbar(minimal) + hero(minimal) + features(list) + testimonials(simple) + contact + footer(minimal) |
| Institucional | Institucional | navbar + hero(centered) + features(icon-left) + stats + testimonials + contact + footer(columns) |

## Ordem de Implementação

1. Criar `pageTemplates.ts` com todos os templates e conteúdo contextualizado
2. Exportar previews da SectionGallery
3. Criar `PageTemplatePreview.tsx`
4. Redesenhar step `template` no `NewPageDialog`
5. Adicionar novas variantes de secções (render nos ficheiros de secção)

