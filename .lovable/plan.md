

# Corrigir erro 522 no Cloudflare Worker

## Diagnóstico

- A Edge Function `serve-page` funciona corretamente (testada internamente, retorna HTML com status 200)
- O erro 522 vem do Cloudflare Worker que faz proxy para a Edge Function
- Possíveis causas no Worker: uso incorreto de `request.waitUntil` (não existe), ou erro de fetch silencioso

## O que verificar e corrigir

### 1. Código correto do Worker (para o utilizador aplicar no Cloudflare)

```javascript
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const hostname = url.hostname;
    const path = url.pathname;

    const edgeFnUrl = `https://flsmuaimzweevjdxdapp.supabase.co/functions/v1/serve-page?hostname=${encodeURIComponent(hostname)}&path=${encodeURIComponent(path)}`;

    try {
      const response = await fetch(edgeFnUrl);
      const html = await response.text();

      const newResponse = new Response(html, {
        status: response.status,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': response.status === 200
            ? 'public, max-age=300, s-maxage=600'
            : 'no-cache',
        },
      });

      if (response.status === 200) {
        const cache = caches.default;
        ctx.waitUntil(cache.put(new Request(url.toString()), newResponse.clone()));
      }

      return newResponse;
    } catch (err) {
      return new Response('Erro ao carregar página: ' + err.message, {
        status: 502,
        headers: { 'Content-Type': 'text/plain' },
      });
    }
  },
};
```

Diferenças-chave vs versão anterior:
- `ctx.waitUntil` (correto) em vez de `request.waitUntil` (não existe, causa crash silencioso)
- Try/catch para evitar 522 — retorna 502 com mensagem se falhar
- Parâmetro `ctx` explícito na assinatura `(request, env, ctx)`

### 2. Acesso às páginas

As páginas ficam acessíveis como:
- `teste.semarketize.com/` — primeira página publicada
- `teste.semarketize.com/SLUG` — página pelo slug (sem `/p/`)

O utilizador estava a aceder com `/p/teste` — o prefixo `/p/` não é necessário no novo modelo.

## Ficheiros a alterar

Nenhum ficheiro do projeto precisa de alteração. A correção é apenas no Worker do Cloudflare (código acima para o utilizador copiar e colar).

