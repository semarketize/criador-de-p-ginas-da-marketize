

# Melhorar Verificação de Domínio com Health Check Real

## Problema
A verificação atual só consulta registos DNS e marca como "active" se o IP/CNAME estiver correto. Isso gera falsos positivos — o domínio pode apontar para o IP certo mas não funcionar (ex: Cloudflare Error 1034).

## Alterações

### 1. Edge Function `verify-dns` — Adicionar health check HTTP
Após verificar os registos DNS, fazer um `fetch` HTTP ao domínio para confirmar que responde:
- Tentar `GET https://{domain}` com timeout de 5s
- Se responder com status 2xx ou 3xx → domínio funcional
- Se falhar ou retornar erro (como 1034) → marcar como `dns_ok` mas não `active`
- Novo campo no response: `reachable: boolean`

Novos statuses possíveis:
- `pending` — sem registos DNS configurados
- `dns_ok` — DNS aponta corretamente mas o site não responde
- `active` — DNS correto E site acessível
- `error` — DNS mal configurado

### 2. Hook `useDomains.ts` — Atualizar lógica de status
- Mapear o novo status `dns_ok` para a UI
- Continuar polling enquanto status for `pending` ou `dns_ok`

### 3. `DomainSettings.tsx` — UI melhorada
- Novo badge para `dns_ok`: "DNS OK — Aguardando ativação" (cor amarela/warning)
- Adicionar aviso no Cloudflare: "Desative o proxy (nuvem laranja) ou configure o domínio via Definições do Projeto → Domínios"
- Mostrar mensagem explicativa quando o domínio está em `dns_ok`

### 4. Instruções Cloudflare — Corrigir texto
- Remover "pode manter o proxy ativo"
- Substituir por: "Recomendamos desativar o proxy (nuvem cinza — DNS only) para evitar conflitos"

## Detalhes Técnicos
- O health check usa `fetch` com `signal: AbortSignal.timeout(5000)` no Deno
- Não segue redirects (`redirect: 'manual'`) para detetar respostas válidas sem loops
- O status `dns_ok` indica que o utilizador precisa de conectar o domínio no Lovable para completar a ativação

