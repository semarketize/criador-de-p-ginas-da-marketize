## Diagnóstico

A captura de screenshot **nunca funcionou para nenhuma página** (todas as 3 páginas têm `thumbnail_url = NULL`, incluindo "Teste" que está publicada). A causa raiz:

- O secret `PUBLIC_SITE_URL` **não está definido**, então o código usa o fallback `https://pages.semarketize.com`.
- Esse domínio devolve **404** para `/p/teste` — o microlink acaba a fotografar uma página de erro (ou a resposta é tão pequena que o guard `< 500 bytes` descarta tudo).
- O URL público real onde as páginas servem é `https://page-pal-ai-25.lovable.app/p/{slug}` (devolve 200).
- Além disso, falhas são silenciosas: o botão "Atualizar miniatura" devolve erro genérico sem feedback claro ao utilizador.

## O que vai mudar

### 1. Resolver o URL público corretamente (ambas edge functions)

Nova função partilhada `resolvePublicUrl(supabase, page)`:

1. Procurar em `custom_domains` por `page_id = page.id AND status = 'verified'` → se existir, usar `https://{domain}/p/{slug}` (ou `/` se for root).
2. Senão, ler `PUBLIC_SITE_URL` (env).
3. Senão, fallback para `https://page-pal-ai-25.lovable.app` (URL publicado real do projeto).

Aplicar em `generate-static-html/index.ts` (função `captureThumbnail`) e `regenerate-thumbnail/index.ts`.

### 2. Tornar falhas visíveis

- `regenerate-thumbnail` passa a devolver mensagem específica em vez de "Falha ao capturar screenshot":
  - se URL não responde (HEAD != 200): "Página pública não acessível em {url}"
  - se microlink falha: incluir `status` e primeira linha do corpo
  - se imagem < 500 bytes: "Microlink devolveu imagem inválida (possivelmente 404)"
- No `Dashboard.tsx`, o `onClick` do "Atualizar miniatura" já mostra toast em caso de erro — confirmar que mostra a mensagem da função (não só erro genérico).

### 3. Backfill on-demand para páginas já publicadas sem thumbnail

No `Dashboard.tsx`, dentro do `useEffect` de cada página publicada sem `thumbnail_url`, disparar `supabase.functions.invoke('regenerate-thumbnail', { body: { page_id } })` automaticamente uma única vez por sessão (guardado em `sessionStorage` para evitar loop). Assim, "Teste" gera miniatura na próxima abertura do Dashboard sem precisar de clique.

### 4. Adicionar secret `PUBLIC_SITE_URL` (opcional mas recomendado)

Depois de validares qual o domínio canónico que queres usar (lovable.app, semarketize.com, ou outro), configurar como secret para evitar depender do fallback.

## Detalhes técnicos

- Tabela `custom_domains` tem colunas: `id, user_id, domain, status, page_id, ...` — usar `status = 'verified'` (confirmar valor exato em uso).
- `captureThumbnail` continua a guardar em `page-assets/thumbnails/{page_id}.jpg` com `cacheControl: '60'`.
- Manter `fullPage=false`, `viewport.width=1280&viewport.height=720` (primeira dobra apenas).
- O guard `bytes.length < 500` mantém-se, mas agora é mais raro disparar porque o URL responderá 200.

## Fora de scope

- Backfill automático em background sem abrir Dashboard (cron / trigger SQL).
- Versões mobile do screenshot.
- Configurar domínio canónico — só sugiro adicionar o secret depois de confirmares qual usar.

## Ficheiros tocados

- `supabase/functions/generate-static-html/index.ts` — novo `resolvePublicUrl`.
- `supabase/functions/regenerate-thumbnail/index.ts` — novo `resolvePublicUrl` + mensagens de erro detalhadas.
- `src/pages/Dashboard.tsx` — auto-trigger de regeneração para páginas publicadas sem thumbnail.