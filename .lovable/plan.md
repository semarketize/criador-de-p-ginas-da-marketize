

# Carregamento Ultra-Rápido de Páginas Públicas

## Problema Atual

Existem **dois caminhos** de servir páginas, ambos com limitações:

1. **Rota SPA** (`/p/:slug`): O browser carrega todo o bundle React (~300KB+), depois faz uma query ao banco, depois renderiza com React. Lento.
2. **Edge Function** (`serve-page`): Gera HTML no servidor a cada pedido, mas consulta o banco **todas as vezes**. Cache-Control de apenas 60s/300s.

## Solução: HTML Estático Pré-Gerado

A abordagem mais rápida é **gerar o HTML no momento da publicação** e armazená-lo, eliminando toda a computação no momento do acesso.

```text
Fluxo atual:
  Visitante → Edge Function → Query DB → Gera HTML → Responde

Fluxo novo:
  Publicar → Gera HTML → Guarda no Storage (page-assets)
  Visitante → Edge Function → Lê HTML do Storage (cache) → Responde
```

### Implementação em 3 partes

#### 1. Gerar HTML estático ao publicar

**Ficheiro: `src/hooks/usePages.ts`** — No `useUpdatePage`, quando `status === 'published'`, chamar uma nova edge function `generate-static-html` que:
- Recebe o `page_id`
- Busca os dados da página
- Gera o HTML completo (reutilizando `buildFullHtml`)
- Guarda em Storage: `page-assets/static/{page_id}.html`
- Guarda também por slug: `page-assets/static/slug-{slug}.html`

**Ficheiro: `supabase/functions/generate-static-html/index.ts`** (nova edge function)
- Recebe `{ page_id }` via POST
- Busca a página no DB
- Gera HTML com `buildFullHtml` (copiar lógica existente do serve-page)
- Upload para bucket `page-assets` com path `static/{page_id}.html`
- Responde com sucesso

#### 2. Servir HTML estático na edge function

**Ficheiro: `supabase/functions/serve-page/index.ts`** — Modificar para:
- Primeiro tentar ler o HTML do Storage (`page-assets/static/{page_id}.html`)
- Se existir, servir diretamente com cache longo (`Cache-Control: public, max-age=3600, s-maxage=86400`)
- Fallback: gerar dinamicamente como faz hoje (e guardar no Storage para próxima vez)

#### 3. Rota `/p/:slug` servir HTML estático

**Ficheiro: `src/pages/PublicPage.tsx`** — Duas opções (recomendo a A):

**Opção A — Redirecionar para HTML estático**: Ao invés de renderizar com React, verificar se existe HTML no Storage e servir via iframe ou redirect. Mais simples.

**Opção B — Manter SPA mas com prefetch**: Usar `<link rel="prefetch">` no `index.html` e React Query `staleTime` longo. Melhoria parcial.

**Opção recomendada**: Criar uma rota no Vercel (`pages.semarketize.com/p/:slug`) que faz proxy direto ao ficheiro estático no Storage, sem carregar o React. Isso dá carregamento instantâneo.

### Otimizações adicionais incluídas

- **Invalidação**: Ao republicar/editar, regenerar o HTML estático automaticamente
- **Fonts preload**: Adicionar `<link rel="preload">` para as fontes no HTML gerado
- **Imagens**: Adicionar `loading="lazy"` e `decoding="async"` nas imagens do HTML
- **CSS inline**: O HTML já tem CSS inline (sem ficheiros externos além de fontes)
- **Minificação**: Comprimir o HTML antes de guardar no Storage

## Ficheiros afetados

| Ficheiro | Ação |
|---|---|
| `supabase/functions/generate-static-html/index.ts` | Novo — gera e guarda HTML |
| `supabase/functions/serve-page/index.ts` | Editar — ler do Storage primeiro |
| `src/hooks/usePages.ts` | Editar — chamar geração ao publicar |
| `src/pages/PublicPage.tsx` | Editar — servir HTML estático ou redirect |

## Resultado esperado

- **Primeira visita**: ~50-100ms (leitura do Storage + cache CDN)
- **Visitas seguintes**: ~10-20ms (servido do cache CDN)
- **Vs. atual SPA**: ~2-4 segundos (bundle React + query + render)
- **Vs. atual edge function**: ~200-500ms (query DB + geração HTML)

