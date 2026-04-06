# Funcionalidades em Falta para um Sistema Completo

## Análise do Estado Atual

O sistema já tem uma base sólida: autenticação, editor visual com 12+ tipos de secções, 17 templates de nicho, HTML estático pré-gerado, SEO/tracking, exportação HTML, undo/redo, autosave, drag-and-drop, temas/paletas, e elementos avançados (WhatsApp, countdown, embeds, etc.).

## Funcionalidades em Falta (por prioridade)

### 2. Recuperação de Password

**Problema**: Não existe fluxo de "Esqueci a password". Se o utilizador perder a password, fica bloqueado.

- Adicionar link "Esqueceu a password?" no Auth
- Criar página `/reset-password` para definir nova password
- Usar `resetPasswordForEmail` + `updateUser`

### 3. Analytics Básico das Páginas

**Problema**: O utilizador publica páginas mas não sabe quantas visitas teve.

- Registar page views (edge function ou pixel simples)
- Tabela `page_views` (page_id, timestamp, referrer, country)
- Widget no Dashboard com visitas por página (últimos 7/30 dias)

### 4. Preview de Thumbnail no Dashboard

**Problema**: Os cards das páginas no Dashboard mostram apenas um ícone genérico — sem referência visual do conteúdo.

- Gerar uma miniatura visual (reutilizar o `PageTemplatePreview` ou screenshot via edge function)
- Mostrar no card do Dashboard em vez do ícone FileText

### 5. Confirmação de Eliminação

**Problema**: Eliminar uma página não pede confirmação — um clique errado e a página desaparece.

- Dialog de confirmação antes de eliminar

### 6. Pesquisa/Filtro de Páginas no Dashboard

**Problema**: Com muitas páginas, não há como pesquisar ou filtrar (por status, data, nome).

- Campo de busca no topo
- Filtro por status (rascunho/publicada)
- Ordenação (nome, data, status)

### 7. Alterar Password na Conta

**Problema**: A página de Settings/Conta não permite alterar a password.

- Formulário para alterar password (password atual + nova)

### 8. Responsividade do Editor

**Problema**: O editor (sidebar + canvas + properties) não é usável em mobile/tablet.

- Adaptar layout do editor para tablets (collapsible panels)
- Mensagem de aviso em ecrãs muito pequenos

### 9. Favicon Personalizado

**Problema**: As páginas publicadas usam o favicon padrão da app.

- Campo no SEO settings para upload de favicon
- Incluir no HTML estático gerado

### 10. Despublicar Página

**Problema**: Depois de publicada, não há opção de despublicar (voltar a rascunho).

- Botão "Despublicar" no editor quando a página está publicada

## Implementação Proposta

### Fase A — Essenciais (maior impacto)

1. **Formulários funcionais** — tabela + edge function + dashboard de submissões
2. **Recuperação de password** — Auth + página de reset
3. **Confirmação de eliminação** — dialog simples
4. **Despublicar página** — botão no toolbar
5. **Alterar password** — formulário na Settings

### Fase B — Experiência melhorada

6. **Analytics de visitas** — tabela + tracking + widget
7. **Thumbnails no Dashboard** — preview visual nos cards
8. **Pesquisa/filtro no Dashboard** — busca + filtros
9. **Favicon personalizado** — campo SEO + inclusão no HTML

### Fase C — Polish

10. **Responsividade do editor** — tablet-friendly

### Ficheiros afetados (estimativa)


| Ficheiro                                            | Fases |
| --------------------------------------------------- | ----- |
| `src/pages/Auth.tsx`                                | A     |
| Nova: `src/pages/ResetPassword.tsx`                 | A     |
| `src/App.tsx` (rota /reset-password)                | A     |
| `src/pages/Settings.tsx`                            | A     |
| `src/pages/Dashboard.tsx`                           | A, B  |
| `src/components/editor/EditorToolbar.tsx`           | A     |
| Nova: `supabase/functions/submit-form/index.ts`     | A     |
| Nova: `src/pages/FormSubmissions.tsx` ou componente | A     |
| Migração DB: `form_submissions` + `page_views`      | A, B  |
| `src/components/editor/SeoSettings.tsx`             | B     |
| `supabase/functions/generate-static-html/index.ts`  | B     |
| `src/hooks/usePages.ts`                             | A     |


Posso implementar tudo de uma vez ou fase por fase.