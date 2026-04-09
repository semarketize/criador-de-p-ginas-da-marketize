

# Melhorar o Gerador de Sites e Editor

## Problemas Identificados

1. **Paletas de cores limitadas** — Apenas 5 opções pré-definidas (slate, blue, emerald, violet, rose), todas conservadoras
2. **Layouts repetitivos** — A IA só gera variantes básicas (`centered`, `grid`, `cards`), resultando em sites visualmente iguais
3. **Sem referências visuais** — O utilizador não pode enviar URLs ou imagens de inspiração
4. **Textos desproporcionais** — Fontes demasiado grandes em mobile e em certas variantes
5. **Sem controlo de camadas** — Não é possível reordenar elementos dentro de uma secção (z-index, logo acima do texto, etc.)

---

## Plano de Implementação

### 1. Expandir Paletas de Cores + Cor Personalizada

**Ficheiros:** `src/types/editor.ts`, `src/components/editor/ThemeSelector.tsx`

- Adicionar 5-7 novas paletas mais ousadas (amber/dourado, cyan/turquesa, indigo, coral, teal, vermelho, preto/dourado luxury)
- Adicionar opção "Personalizado" onde o utilizador define cores primary e accent com color pickers
- Actualizar `PageTheme` para suportar `customPrimary?` e `customAccent?`
- Actualizar `getThemeCSSVars` para usar cores custom quando definidas

### 2. Upload de Referências Visuais no Wizard

**Ficheiros:** `src/components/editor/NewPageDialog.tsx`, `supabase/functions/generate-page/index.ts`

- Adicionar um novo passo ao wizard (entre keywords e tom): **"Referências visuais"**
  - Campo de URL(s) de sites de referência (até 3)
  - Textarea para descrever o estilo visual desejado ("minimalista com muito espaço branco", "dark mode premium", etc.)
- No prompt da IA, incluir as referências como contexto para escolher variantes, paletas e estrutura mais adequadas
- A IA usará estas referências para seleccionar variantes mais criativas e combinações de layout menos genéricas

### 3. IA Gera Layouts Mais Criativos

**Ficheiros:** `supabase/functions/generate-page/index.ts`

- Expandir o `SYSTEM_PROMPT` para:
  - Incluir TODAS as variantes disponíveis por tipo de secção (actualmente só lista `centered`, `grid`, etc.)
  - Instrução para variar as variantes entre secções (não repetir `grid` + `cards` em todas)
  - Instrução para usar variantes visuais fortes: `gradient`, `split-image`, `floating`, `dark-gradient`, `alternating`, `large-quote`
  - Permitir gerar `titleStyle`, `subtitleStyle`, `ctaStyle` com cores, tamanhos e pesos customizados
  - Gerar `sectionStyle` com backgrounds, overlays e animações
- Expandir a estrutura JSON de exemplo no prompt para incluir estes campos de estilo

### 4. Ajustar Tipografia Responsiva

**Ficheiros:** `src/components/editor/sections/HeroSection.tsx`, `FeaturesSection.tsx`, `CtaSection.tsx`, `TestimonialsSection.tsx`

- Reduzir tamanhos base dos títulos: `text-4xl md:text-5xl lg:text-6xl` → `text-3xl md:text-4xl lg:text-5xl`
- Subtítulos: `text-lg md:text-xl` → `text-base md:text-lg`
- Adicionar `clamp()` CSS para escalonamento fluido
- Garantir que textos longos gerados pela IA não ultrapassam containers

### 5. Reordenação de Elementos (Camadas) na Secção Blank

**Ficheiros:** `src/components/editor/PropertiesPanel.tsx`, `src/components/editor/properties/ElementProperties.tsx`

- Na lista de elementos da secção blank, adicionar botões ↑/↓ para mover elementos na ordem de renderização
- Adicionar campo `zIndex` no `ElementStyle` para controlo de sobreposição
- Permitir "Mover para cima / Mover para baixo" no painel de propriedades do elemento seleccionado

### 6. Logo no Hero (Acima do Texto)

**Ficheiros:** `src/types/editor.ts`, `src/components/editor/sections/HeroSection.tsx`, `src/components/editor/properties/HeroProperties.tsx`

- Adicionar campo `logoUrl?: string` e `logoSize?: number` ao `HeroContent`
- Renderizar logo centrado acima do título quando definido
- Adicionar upload de logo no painel de propriedades do Hero

---

## Resumo de Ficheiros

| Ficheiro | Alteração |
|----------|-----------|
| `src/types/editor.ts` | Novas paletas, `customPrimary/Accent` no theme, `zIndex` no ElementStyle, `logoUrl` no HeroContent |
| `src/components/editor/ThemeSelector.tsx` | Novas paletas + color picker custom |
| `src/components/editor/NewPageDialog.tsx` | Novo passo "Referências visuais" (passo 7, total 10) |
| `supabase/functions/generate-page/index.ts` | Prompt expandido com variantes, estilos e referências |
| `src/components/editor/sections/HeroSection.tsx` | Logo acima do título + tipografia ajustada |
| `src/components/editor/sections/FeaturesSection.tsx` | Tipografia responsiva ajustada |
| `src/components/editor/sections/CtaSection.tsx` | Tipografia responsiva ajustada |
| `src/components/editor/sections/TestimonialsSection.tsx` | Tipografia responsiva ajustada |
| `src/components/editor/properties/HeroProperties.tsx` | Upload de logo |
| `src/components/editor/PropertiesPanel.tsx` | Reordenação de elementos ↑/↓ |
| `src/components/editor/properties/ElementProperties.tsx` | Campo zIndex |

