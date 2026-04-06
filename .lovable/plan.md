

# Páginas de erro com branding + Cache inteligente no Worker

## O que vamos fazer

### 1. Páginas de erro bonitas na Edge Function `serve-page`

Substituir os HTMLs simples das 3 páginas de erro por páginas completas com design profissional e branding SeMarketize:

- **Domínio não encontrado** (linha 250) — quando o hostname não existe na tabela
- **Nenhuma página publicada** (linha 271) — domínio válido mas sem páginas
- **Página/slug não encontrado** (linha 296) — slug inválido

Cada página terá:
- Fundo com gradiente escuro
- Logo/marca SeMarketize
- Ícone ilustrativo (ex: globo, página, lupa)
- Título e descrição claros em português
- Botão de ação (voltar ou ir para semarketize.com)
- Footer discreto com copyright
- Design responsivo com CSS inline

### 2. Cache inteligente no Cloudflare Worker

O SSL já é automático via Cloudflare (qualquer domínio configurado como Custom Domain no Worker tem HTTPS). Para o cache:

**Instruções atualizadas para o Worker:**
```javascript
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const hostname = url.hostname;
    const path = url.pathname;
    const cacheKey = new Request(url.toString(), request);
    const cache = caches.default;

    // Tentar cache primeiro
    let response = await cache.match(cacheKey);
    if (response) return response;

    // Buscar da Edge Function
    const edgeFnUrl = `https://flsmuaimzweevjdxdapp.supabase.co/functions/v1/serve-page?hostname=${encodeURIComponent(hostname)}&path=${encodeURIComponent(path)}`;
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

    // Só guardar em cache respostas 200
    if (origin.status === 200) {
      request.waitUntil(cache.put(cacheKey, response.clone()));
    }

    return response;
  },
};
```

## Ficheiros a alterar

- `supabase/functions/serve-page/index.ts` — substituir os 3 blocos de HTML de erro por páginas completas com branding

## Notas
- O SSL é automático no Cloudflare — não precisa de configuração adicional
- O código do Worker atualizado será fornecido como instrução ao utilizador (não é código do projeto)

