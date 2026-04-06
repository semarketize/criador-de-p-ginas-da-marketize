

# Edição Livre de Slug no Dashboard

## Resumo
Permitir que o utilizador edite o slug (URL) de cada página diretamente no dashboard ou no dropdown de ações do card, com validação e feedback visual.

## Alterações

### 1. `src/hooks/usePages.ts` — Suportar atualização de slug
- No `useUpdatePage`, adicionar `slug` ao payload quando presente nas updates

### 2. `src/pages/Dashboard.tsx` — Adicionar edição de slug
- Adicionar um estado para controlar qual página está a ser editada (`editingSlugId`)
- No card de cada página, ao lado do link `/p/{slug}`, mostrar um botão de edição (ícone lápis)
- Ao clicar, abrir um pequeno Dialog/Popover com:
  - Input para o novo slug, pré-preenchido com o slug atual
  - Validação: apenas letras minúsculas, números e hífens (`/^[a-z0-9-]+$/`)
  - Botão "Guardar" que chama `useUpdatePage` com o novo slug
  - Feedback via toast de sucesso/erro
- A slug editada também aparece para páginas em rascunho (não só publicadas)

### 3. Validação e UX
- Impedir slugs vazios ou com caracteres inválidos
- Mostrar mensagem de erro inline se o formato for inválido
- Se o slug já existir (erro de unique constraint do DB), mostrar toast com mensagem clara

## Detalhes Técnicos
- A coluna `slug` na tabela `pages` já existe e tem constraint `NOT NULL`
- Não são necessárias migrações de base de dados
- Componentes: Dialog, Input, Button (já existentes no projeto)

