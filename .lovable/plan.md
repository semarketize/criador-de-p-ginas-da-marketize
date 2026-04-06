

# Domínio Único por Utilizador — Páginas como Slugs

## Modelo Atual

Cada domínio está associado ao `user_id` do utilizador. Todas as páginas publicadas desse utilizador ficam automaticamente disponíveis como slugs do domínio.

Exemplo:
- `meudominio.com/` → primeira página publicada (por `created_at`)
- `meudominio.com/pagina-vendas` → página com slug `pagina-vendas`

## Arquitetura

```text
Cliente (qualquer registrador)
  │
  │  CNAME → proxy.semarketize.com
  │
  ▼
Cloudflare Worker (proxy universal)
  │
  │  Lê hostname + path → chama Edge Function
  │
  ▼
Edge Function "serve-page"
  │
  │  hostname → user_id → slug → gera HTML
  │
  ▼
HTML completo da página servido
```

## Código do Worker (Cloudflare)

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

## Notas Técnicas
- O campo `page_id` na tabela `custom_domains` não é mais utilizado
- A Edge Function usa `SUPABASE_SERVICE_ROLE_KEY` para ler dados sem autenticação
- SSL automático via Cloudflare
- Cache de 5 min no Worker, 1-5 min na Edge Function
