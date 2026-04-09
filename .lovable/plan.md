

# Melhorar Responsividade, Flexibilidade e Controlo do Editor

## Problemas Identificados (das screenshots e feedback)

1. **Imagem do Hero cortada** — A imagem (logo) é forçada num container com `aspectRatio: '4/3'` e `object-cover`, cortando PNGs/logos. O `ImageUpload` também força aspect ratio.
2. **Colunas de Features fixas** — Mínimo é 2 colunas, não há opção "1 coluna" (lista vertical).
3. **Testimonials rígidos** — Variante "grid" força 3 colunas fixas, sem opção de personalizar.
4. **Edições mobile afetam desktop** — Não há estilos condicionais por dispositivo nas secções template.
5. **ImageUpload com container rígido** — Força aspect ratio fixo, imagens PNG com fundo aparecem "dentro de um bloco".
6. **Sem reordenação visual de elementos nas secções template** — Só funciona na secção "blank".

## Plano (Priorizado por Impacto)

### 1. Corrigir Imagem/Logo no Hero

**Ficheiros:** `HeroSection.tsx`, `ImageUpload.tsx`, `HeroProperties.tsx`

- Na variante `split`/`centered`, a imagem usa `style={{ aspectRatio: '4/3' }}` com `object-cover` — remover aspect ratio forçado, usar `object-contain` para logos
- Adicionar propriedade `imageMode` ao `HeroContent`: `'cover' | 'contain'` (default: `cover`)
- No `ImageUpload`, quando `aspectRatio="auto"`, não forçar ratio — o container adapta-se à imagem
- No painel de propriedades do Hero, adicionar select "Ajuste da imagem" (Preencher / Conter)

### 2. Features: Adicionar Opção 1 Coluna

**Ficheiros:** `FeaturesProperties.tsx`, `FeaturesSection.tsx`

- Adicionar `<SelectItem value="1">1 Coluna</SelectItem>` no selector de colunas
- No `FeaturesSection`, tratar `cols === 1` com `grid-cols-1` (sem breakpoint multi-coluna)

### 3. Testimonials: Colunas Personalizáveis

**Ficheiros:** `TestimonialsSection.tsx`, `TestimonialsProperties.tsx`, `TestimonialsContent` em `types/editor.ts`

- Adicionar `columns?: number` (1-4) ao `TestimonialsContent`
- No painel de propriedades, adicionar selector de colunas
- No componente, usar `columns` para definir grid dinâmico em vez de fixo `md:grid-cols-2` / `md:grid-cols-3`

### 4. ImageUpload: Modo Flexível

**Ficheiro:** `ImageUpload.tsx`

- Quando `aspectRatio="auto"`, não definir `aspectRatio` no style — o container cresce com a imagem
- Adicionar prop `objectFit?: 'cover' | 'contain'` (default: `cover`)
- Imagens PNG/logos mostram-se inteiras sem corte

### 5. Estilos Independentes Mobile vs Desktop (Fase 1)

**Ficheiros:** `HeroSection.tsx`, `SectionRenderer.tsx`, `types/editor.ts`

- Adicionar ao `SectionStyle`: `mobilePaddingY?: number`, `mobileFontScale?: number`
- No `SectionRenderer`, detectar viewport e aplicar estilos mobile quando `viewMode === 'mobile'` ou via media query
- Adicionar no painel "Estilo" uma secção "Mobile" com override de padding e escala de fonte
- **Nota**: Isto é a fase 1 — controlo básico. Um sistema completo tipo Elementor requer refactor maior.

### 6. Hero: Posição da Imagem Configurável

**Ficheiro:** `HeroContent` em `types/editor.ts`, `HeroSection.tsx`, `HeroProperties.tsx`

- Adicionar `imagePosition?: 'right' | 'left' | 'background' | 'below'` ao `HeroContent`
- Na variante split, trocar a ordem do grid conforme posição
- Adicionar selector "Posição da imagem" no painel

---

## Resumo de Ficheiros

| Ficheiro | Alteração |
|----------|-----------|
| `src/types/editor.ts` | `imageMode`, `imagePosition` no HeroContent; `columns` no TestimonialsContent; `mobilePaddingY`/`mobileFontScale` no SectionStyle |
| `src/components/editor/sections/HeroSection.tsx` | `object-contain` condicional, posição de imagem configurável |
| `src/components/editor/sections/FeaturesSection.tsx` | Suporte a 1 coluna |
| `src/components/editor/sections/TestimonialsSection.tsx` | Colunas dinâmicas |
| `src/components/editor/properties/HeroProperties.tsx` | Select ajuste imagem + posição |
| `src/components/editor/properties/FeaturesProperties.tsx` | Opção 1 coluna |
| `src/components/editor/properties/TestimonialsProperties.tsx` | Selector colunas |
| `src/components/editor/ImageUpload.tsx` | Modo auto sem aspect ratio forçado |
| `src/components/editor/properties/StyleProperties.tsx` | Secção "Mobile" com overrides |
| `src/components/editor/SectionRenderer.tsx` | Aplicar estilos mobile condicionais |

