## Objetivo

Garantir que cada utilizador autenticado vê **apenas dados associados ao próprio UUID** no Dashboard, Submissions, Settings e barra de notificações. O painel `/admin` (super_admin) mantém visão global — não é alterado.

## Contexto

As políticas RLS já restringem por `auth.uid() = user_id` em todas as tabelas, **mas** as policies `Super admins can view all …` em `pages`, `form_submissions`, `page_views`, `profiles` e `user_roles` fazem com que, quando o utilizador autenticado é super_admin, qualquer `SELECT *` no cliente devolva também linhas de outros utilizadores. Hoje o Dashboard, o ecrã de Submissões e os indicadores de cartão ficam "poluídos" para super_admins; pior, em caso de regressão futura nas policies, queries sem filtro `user_id` no cliente seriam um caminho directo de fuga.

A solução é **defense-in-depth**: filtrar explicitamente por `user_id` (ou via join `pages.user_id`) em todos os hooks usados fora do `/admin`, mesmo quando o RLS já o faria.

## Alterações

### 1. `src/hooks/useFormSubmissions.ts`
- `useAllSubmissions`: substituir o `select('*')` por `select('*, pages!inner(user_id)')` e adicionar `.eq('pages.user_id', user.id)`.
- `useFormSubmissions(pageId)`: idem — fazer `inner join` para `pages` e restringir a `pages.user_id = user.id`, garantindo que mesmo um `pageId` arbitrário não devolve dados alheios.

### 2. `src/hooks/usePageViews.ts`
- `usePageViewStats`: passar a fazer `select('page_id, created_at, pages!inner(user_id)')` com `.eq('pages.user_id', user.id)`.

### 3. `src/hooks/usePages.ts`
- `usePage(id)`: adicionar `.eq('user_id', user.id)` (já existe filtro de RLS, mas reforçamos no cliente para super_admin não abrir uma página alheia ao navegar directamente para `/editor/<id>`).
- `usePages` já filtra correctamente — sem alteração.

### 4. `src/hooks/useNotifications.ts`
- `useNotifications`: adicionar `.or(\`target_user_id.is.null,target_user_id.eq.${user.id}\`)` e ordenar — evita que o super_admin veja na sineta notificações dirigidas a outros utilizadores.
- `useNotificationReads`: adicionar `.eq('user_id', user.id)`.

### 5. `src/hooks/useDomains.ts`
- `useDomains`: adicionar `.eq('user_id', user.id)` (defense-in-depth; RLS já restringe).

### 6. `src/pages/Submissions.tsx` (verificar)
- Quando entra via `/submissions/:pageId`, validar que `usePage(pageId)` devolve um registo do próprio user; caso contrário, mostrar 404. Já decorre do passo 3.

### Fora do âmbito (intencionalmente)
- `src/pages/AdminPanel.tsx` e `src/hooks/useAdminData.ts` mantêm visão global — é a função do super_admin.
- Policies RLS no banco não são alteradas (mantém o super_admin no `/admin`).
- Edge functions (`admin-users`, `app-context`, etc.) já validam JWT e papel; sem alterações.

## Validação

1. Login como utilizador normal → Dashboard mostra apenas as próprias páginas, estatísticas, submissões e domínios (comportamento inalterado).
2. Login como super_admin → Dashboard mostra **apenas** páginas/submissões/domínios do próprio super_admin; `/admin` continua a mostrar tudo.
3. Tentar abrir `/editor/<id-de-outro-user>` como super_admin → query do `usePage` devolve vazio → redirect para dashboard (comportamento existente para "página não encontrada").
4. Sineta de notificações: super_admin vê apenas globais + as suas dirigidas, não as de outros.