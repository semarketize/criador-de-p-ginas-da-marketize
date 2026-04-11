

## CORS — O que significa e o que vamos fazer

### O que é CORS
CORS controla quais sites podem chamar as suas Edge Functions a partir do navegador. Hoje todas têm `Access-Control-Allow-Origin: '*'` — qualquer site pode chamá-las.

### Classificação das funções

| Função | Quem chama | CORS |
|---|---|---|
| `admin-users` | Só o painel | **Restringir** |
| `generate-bg-image` | Só o editor | **Restringir** |
| `generate-page` | Só o editor | **Restringir** |
| `generate-static-html` | Só o editor | **Restringir** |
| `improve-section` | Só o editor | **Restringir** |
| `verify-dns` | Só o painel | **Restringir** |
| `submit-form` | Visitantes de páginas publicadas | Manter `*` |
| `track-view` | Visitantes de páginas publicadas | Manter `*` |
| `serve-page` | Visitantes / navegador direto | Manter `*` |

### Implementação

Para as 6 funções privadas, substituir o `'*'` por uma lista de origens permitidas:

```typescript
const ALLOWED_ORIGINS = [
  'https://page-pal-ai-25.lovable.app',
  'https://id-preview--f2c8d985-f78b-46cd-9702-b6f78ed087a1.lovable.app',
  'http://localhost:8080',
];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('Origin') || '';
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : '';
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, ...',
  };
}
```

Se a origem não estiver na lista, o navegador bloqueia a resposta automaticamente.

### Ficheiros a modificar
- `supabase/functions/admin-users/index.ts`
- `supabase/functions/generate-bg-image/index.ts`
- `supabase/functions/generate-page/index.ts`
- `supabase/functions/generate-static-html/index.ts`
- `supabase/functions/improve-section/index.ts`
- `supabase/functions/verify-dns/index.ts`

As 3 funções públicas (`submit-form`, `track-view`, `serve-page`) **não serão alteradas** — precisam aceitar pedidos de qualquer origem.

### Nota importante
Se no futuro conectar um domínio personalizado, basta adicionar esse domínio à lista `ALLOWED_ORIGINS` nas funções.

