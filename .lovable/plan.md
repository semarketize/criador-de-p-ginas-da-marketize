

# Domínio Único por Utilizador — Páginas como Slugs

## O que muda

Atualmente, cada domínio é associado a **uma página específica** via `page_id`. O utilizador quer um modelo mais simples: **um domínio por conta**, e todas as páginas publicadas desse utilizador ficam acessíveis como slugs desse domínio (ex: `meudominio.com/pagina-1`, `meudominio.com/pagina-2`). A raiz (`meudominio.com/`) mostra a primeira página publicada ou uma página índice.

## Alterações

### 1. Base de dados — Remover `page_id` da lógica (sem migração)
- O campo `page_id` na tabela `custom_domains` deixa de ser usado. Em vez de associar domínio→página, o domínio fica associado ao `user_id` e todas as páginas publicadas desse utilizador são servidas como slugs.
- Não é necessária migração — o campo pode ficar nullable e ignorado.

### 2. Edge Function `serve-page` — Routing por slug
- Recebe `hostname` e `path` (slug) do Cloudflare Worker.
- Busca o domínio na tabela `custom_domains` pelo hostname → obtém o `user_id`.
- Se o path for `/` ou vazio: busca a primeira página publicada do utilizador (ordenada por `created_at`), ou mostra página índice com lista de páginas.
- Se o path for `/meu-slug`: busca a página com esse slug E desse `user_id` E status `published`.
- Retorna o HTML gerado.

### 3. Cloudflare Worker — Enviar path junto com hostname
- Atualizar o Worker para enviar o pathname como query param adicional: `?hostname=...&path=/slug`.

### 4. UI — Simplificar DomainSettings
- Remover a coluna "Página" e o dropdown `Select` da tabela de domínios guardados.
- Remover o passo 3 ("Associar página") do stepper — ficam apenas 2 passos.
- Adicionar uma nota explicativa: "Todas as suas páginas publicadas ficam automaticamente disponíveis como subpáginas do seu domínio (ex: `seudominio.com/nome-da-pagina`)."
- Remover o hook `useUpdateDomainPage` do `useDomains.ts`.

### 5. Código do Worker atualizado (instruções para o utilizador)
```javascript
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const hostname = url.hostname;
    const path = url.pathname;
    const edgeFnUrl = `https://flsmuaimzweevjdxdapp.supabase.co/functions/v1/serve-page?hostname=${encodeURIComponent(hostname)}&path=${encodeURIComponent(path)}`;
    const response = await fetch(edgeFnUrl);
    const html = await response.text();
    return new Response(html, {
      status: response.status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    });
  },
};
```

## Ficheiros a alterar
- `supabase/functions/serve-page/index.ts` — novo routing por `user_id` + slug
- `src/components/settings/DomainSettings.tsx` — remover coluna página, simplificar passos
- `src/hooks/useDomains.ts` — remover `useUpdateDomainPage`
- `.lovable/plan.md` — atualizar documentação

