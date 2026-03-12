

## Plano: Tornar o PageForge um Construtor Completo e Profissional

Analisei todo o codebase. O sistema atual tem 10 tipos de secção com variantes, inline editing, painel de propriedades, autosave, IA, templates e exportação HTML. Baseado nas referências do Great Pages e no que falta, aqui está o plano completo organizado em fases implementáveis.

---

### FASE 1 -- Secção em Branco + Elementos Livres (Maior liberdade de customização)

**Problema**: O utilizador só pode adicionar secções pré-definidas. Não há forma de criar layouts personalizados.

**Solução**: Novo tipo de secção `blank` com sistema de elementos individuais arrastáveis dentro dela.

**Tipos (`editor.ts`)**:
- Novo `SectionType: 'blank'`
- Nova interface `BlankContent` com array de `Element[]`
- Interface `Element`: `{ id, type, x, y, width, props }` onde `type` pode ser: `text`, `heading`, `image`, `button`, `divider`, `spacer`, `icon`, `video`
- Cada elemento tem props específicas (texto, URL, tamanho fonte, alinhamento, cor, negrito/itálico, link)

**Barra lateral de elementos** (como na imagem que enviou):
- Componente `ElementToolbar.tsx` -- barra vertical com ícones para cada tipo de elemento
- Arrastar elemento para dentro da secção blank, ou clicar para adicionar
- Ícones: Texto (T), Título (Aa), Imagem, Botão, Separador, Espaçador, Ícone, Vídeo

**Painel de propriedades por elemento**:
- Quando o utilizador clica num elemento dentro de uma secção blank, o `PropertiesPanel` mostra as propriedades desse elemento específico
- Para texto: cor, tamanho, família fonte, peso, decoração (B/I/U/S), alinhamento, link
- Para imagem: URL, alt, border-radius, sombra
- Para botão: texto, link, cor fundo, cor texto, tamanho, border-radius

**Ficheiros**:
- `src/types/editor.ts` -- novo tipo BlankContent + Element
- `src/components/editor/sections/BlankSection.tsx` -- renderiza elementos posicionados
- `src/components/editor/properties/BlankProperties.tsx` -- painel quando nenhum elemento selecionado (cor fundo, altura min)
- `src/components/editor/properties/ElementProperties.tsx` -- painel por elemento selecionado (referência: imagens enviadas)
- `src/components/editor/ElementToolbar.tsx` -- barra lateral com tipos de elementos
- Atualizar: `SectionRenderer.tsx`, `PropertiesPanel.tsx`, `Editor.tsx`, `exportHtml.ts`

---

### FASE 2 -- Painel de Propriedades de Estilo Expandido (referência imagens)

**Problema**: O `StyleProperties.tsx` atual tem apenas cor de fundo e padding. A `AdvancedProperties.tsx` só tem anchor ID e classes CSS. As imagens de referência mostram muito mais.

**Expansões no `SectionStyle`**:
- `opacity?: number` (0-100)
- `shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl'`
- `animation?: 'none' | 'fade' | 'slide' | 'bounce' | 'zoom' | 'shake' | 'fold' | 'roll'`
- `visibleDesktop?: boolean`
- `visibleMobile?: boolean`
- `borderRadius?: number`
- `backgroundImage?: string`
- `backgroundOverlay?: string`

**Ficheiros**:
- `src/types/editor.ts` -- expandir SectionStyle
- `src/components/editor/properties/StyleProperties.tsx` -- adicionar: opacidade slider, seletor de sombra visual (grid 2x3 como na imagem), visibilidade desktop/mobile toggles, animações de entrada (grid de cards como na imagem), border-radius, background image
- `src/components/editor/properties/AdvancedProperties.tsx` -- manter existente
- `src/components/editor/SectionRenderer.tsx` -- aplicar novos estilos
- `src/lib/exportHtml.ts` -- suportar novos estilos

---

### FASE 3 -- Dashboard Completo

**Problema**: O dashboard atual só mostra cards de páginas com dropdown de ações. Falta gestão de perfil, domínios, e informações da conta.

**Novos componentes e rotas**:

1. **Página de Definições** (`/settings`) com tabs:
   - **Perfil**: editar nome, avatar (upload), email (display only)
   - **Domínio**: instruções para conectar domínio personalizado, campo para slug customizado
   - **Conta**: botão de logout, info da conta

2. **Sidebar no Dashboard**: navegação lateral com: Páginas, Definições, (futuramente: Submissões)

3. **Melhoria dos cards de página**: preview thumbnail real (via canvas screenshot ou miniatura gerada), slug editável, link direto para a página pública

**Ficheiros**:
- `src/pages/Settings.tsx` -- nova página
- `src/components/dashboard/DashboardSidebar.tsx` -- sidebar de navegação
- `src/components/dashboard/ProfileSettings.tsx` -- edição de perfil
- `src/components/dashboard/DomainSettings.tsx` -- instruções de domínio
- `src/App.tsx` -- nova rota /settings
- `src/pages/Dashboard.tsx` -- refatorar com sidebar + layout melhorado
- `src/hooks/useProfile.ts` -- CRUD na tabela profiles

---

### FASE 4 -- Undo/Redo

**Hook `useHistory`**: stack de estados (sections + theme), limite de 50 entradas, keyboard shortcuts Ctrl+Z / Ctrl+Y.

**Ficheiros**:
- `src/hooks/useHistory.ts` -- hook genérico
- `src/pages/Editor.tsx` -- integrar com state management
- `src/components/editor/EditorToolbar.tsx` -- botões Undo/Redo

---

### FASE 5 -- Melhorias na Geração por IA

- Adicionar opção de "melhorar secção com IA" no painel de propriedades (reescrever textos de uma secção específica)
- Adicionar fluxo guiado no dialog de nova página: perguntas step-by-step (tipo de negócio, público-alvo, tom de comunicação) em vez de apenas um textarea livre

**Ficheiros**:
- `src/components/editor/NewPageDialog.tsx` -- fluxo guiado
- `src/components/editor/PropertiesPanel.tsx` -- botão "Melhorar com IA"
- `supabase/functions/generate-page/index.ts` -- endpoint para melhorar secção individual

---

### Prioridade de Implementação

| Ordem | Fase | Impacto | Esforço |
|-------|------|---------|---------|
| 1 | Fase 1 (Secção blank + elementos) | Muito alto | Alto |
| 2 | Fase 2 (Estilo expandido) | Alto | Médio |
| 3 | Fase 3 (Dashboard completo) | Alto | Médio |
| 4 | Fase 4 (Undo/Redo) | Médio | Baixo |
| 5 | Fase 5 (IA melhorada) | Médio | Médio |

Sugiro implementar por fases. Qual fase deseja começar primeiro?

