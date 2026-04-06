

# Corrigir verificacao DNS para aceitar proxy.semarketize.com

## Problema

A funcao `verify-dns` valida CNAMEs contra `cname.lovable.app` (linha 10). Como o setup usa um Cloudflare Worker em `proxy.semarketize.com`, os subdomínios dos utilizadores apontam para `proxy.semarketize.com` — que a funcao rejeita como "misconfigured".

Nos logs de rede:
- `teste.semarketize.com` CNAME → `proxy.semarketize.com` → status: `misconfigured`
- Resultado: status atualizado para `error`

## Solucao

Adicionar `proxy.semarketize.com` como alvo CNAME válido na funcao `verify-dns`.

## Alteracoes

### `supabase/functions/verify-dns/index.ts`

Linha 10 — adicionar constante para o proxy:
```typescript
const LOVABLE_CNAME = 'cname.lovable.app'
const PROXY_CNAME = 'proxy.semarketize.com'
```

Linha ~88 — atualizar a validacao CNAME para aceitar ambos:
```typescript
dnsConfigured = records.some((r: any) => 
  r.value.toLowerCase() === LOVABLE_CNAME || 
  r.value.toLowerCase().endsWith('.' + LOVABLE_CNAME) ||
  r.value.toLowerCase() === PROXY_CNAME ||
  r.value.toLowerCase().endsWith('.' + PROXY_CNAME)
)
```

Nenhuma outra alteracao necessaria — apos o deploy, basta verificar novamente `teste.semarketize.com` e o status passara a `dns_ok` ou `active`.

