

# Causa raiz do erro 522 e plano de correção

## Diagnóstico definitivo

Os logs da edge function `serve-page` revelam o problema:

```text
hostname=proxy-semarketize.oficialsocialads.workers.dev path=/
```

O Cloudflare Worker está a enviar **o seu próprio hostname** (`proxy-semarketize.oficialsocialads.workers.dev`) em vez do hostname original do visitante (`teste.semarketize.com`). Isto acontece porque o código do Worker usa `url.hostname` que, quando o acesso é via workers.dev ou CNAME sem route configurado, retorna o hostname do Worker e não o do domínio personalizado.

Como resultado, `serve-page` procura `proxy-semarketize.oficialsocialads.workers.dev` na tabela `custom_domains`, não encontra, e devolve 404. A verificação DNS marca como "origin unreachable" ou "active" por causa do 404/522 upstream.

## Correção necessária no Cloudflare Worker

O Worker precisa usar o header `Host` da request original (que contém `teste.semarketize.com`) em vez de `url.hostname`:

```javascript
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // Usar o Host header original, que preserva o domínio do visitante
    const originalHost = request.headers.get('Host') || url.hostname;
    
    const cacheKey = new Request(url.toString(), request);
    const cache = caches.default;
    
    let response = await cache.match(cacheKey);
    if (response) return response;
    
    const edgeFnUrl = `https://flsmuaimzweevjdxdapp.supabase.co/functions/v1/serve-page?hostname=${encodeURIComponent(originalHost)}&path=${encodeURIComponent(url.pathname)}`;
    const origin = await fetch(edgeFnUrl);
    const html = await origin.text();
    
    response = new Response(html, {
      status: origin.status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': origin.status === 200
          ? 'public, max-age=300, s-maxage=600'
          : 'no-cache',
      },
    });
    
    if (origin.status === 200) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  },
};
```

## Passo adicional: Route no Cloudflare

Para que `request.headers.get('Host')` contenha `teste.semarketize.com`, o domínio `teste.semarketize.com` precisa de estar configurado como **Custom Domain** ou **Route** no Cloudflare Workers, não apenas como CNAME para o `*.workers.dev`. Caso contrário, o Cloudflare resolve o CNAME e o Host header pode já chegar como o workers.dev.

Opções:
1. No Cloudflare Dashboard → Workers → o worker → Settings → Custom Domains → adicionar `teste.semarketize.com`
2. Ou criar um Route `teste.semarketize.com/*` apontando para o Worker

## Alterações no código do projeto (opcionais mas recomendadas)

Nenhuma alteração é estritamente necessária nos ficheiros do projeto — o problema é 100% no Cloudflare Worker externo. Mas podemos melhorar a mensagem de diagnóstico:

### `src/components/settings/DomainSettings.tsx`
- Na linha do status `origin_unreachable`, adicionar uma nota mais específica: "O pedido chega ao proxy mas o hostname enviado pode estar incorreto. Verifique a configuração do Worker no Cloudflare."

## Resumo

| Componente | Estado | Ação |
|---|---|---|
| DNS (`teste.semarketize.com`) | OK | Nenhuma |
| Cloudflare Worker | Bug: envia hostname errado | Corrigir `url.hostname` → `request.headers.get('Host')` |
| Route/Custom Domain no CF | Possivelmente em falta | Adicionar route para `teste.semarketize.com/*` |
| `serve-page` edge function | OK | Nenhuma |
| `verify-dns` edge function | OK | Nenhuma |

