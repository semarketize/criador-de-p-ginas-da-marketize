

# Escolher página da raiz do domínio personalizado

## O que vamos fazer

Adicionar um seletor de página (Select/dropdown) na tabela de domínios guardados para que o utilizador escolha qual página publicada aparece na raiz (`seudominio.com/`). A coluna `page_id` já existe na tabela `custom_domains`.

## Alterações

### 1. `src/components/settings/DomainSettings.tsx`

- Importar `usePages` e o componente `Select`
- Na tabela de domínios guardados, adicionar uma nova coluna "Página raiz" entre "Estado" e "Ações"
- Cada linha mostra um `<Select>` com as páginas publicadas do utilizador como opções, mais uma opção vazia "Nenhuma selecionada"
- Ao mudar, chamar uma nova mutation `useUpdateDomainPage` para atualizar o `page_id`
- Atualizar o info banner para refletir que o utilizador pode escolher a página da raiz

### 2. `src/hooks/useDomains.ts`

- Adicionar nova mutation `useUpdateDomainPage` que faz `update({ page_id })` na tabela `custom_domains` por `id`
- Invalida o query cache `custom-domains` no `onSuccess`

### 3. `supabase/functions/serve-page/index.ts`

- Na consulta do domínio (linha ~247), incluir `page_id` no select: `.select('user_id, status, page_id')`
- No bloco da raiz (linha ~266), se `domainRecord.page_id` existir:
  - Buscar essa página específica por ID em vez de buscar a primeira publicada
  - Se a página não existir ou não estiver publicada, mostrar página de erro "Página raiz não encontrada ou não publicada"
- Se `page_id` for null, manter o comportamento atual (primeira publicada) -- ATUALIZAÇÃO: como o utilizador escolheu "Mostrar erro", quando `page_id` for null, mostrar erro a dizer "Nenhuma página foi selecionada como página inicial deste domínio"

### 4. Redeploy da edge function `serve-page`

## Resumo técnico

- Sem migrações necessárias (coluna `page_id` já existe)
- 3 ficheiros a alterar: `DomainSettings.tsx`, `useDomains.ts`, `serve-page/index.ts`
- O Select filtra apenas páginas com `status === 'published'`

