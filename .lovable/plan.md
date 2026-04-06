

# Corrigir mensagem de "dns_ok" e lógica de reachability para Cloudflare proxy

## Problema

O domínio `teste.semarketize.com` tem DNS configurado corretamente (`configured: true`), mas o `checkReachable` falha porque o Worker no Cloudflare ainda retorna erro (522). Resultado: status fica em `dns_ok` e o toast diz "Verifique se o proxy do Cloudflare está desativado" — mensagem incorreta, pois o proxy **deve** estar ativo.

## Alteracoes

### `src/hooks/useDomains.ts`

1. Atualizar a mensagem do toast para `dns_ok` (linha 119) — remover referencia ao proxy desativado, substituir por mensagem adequada:
   - "DNS configurado corretamente! O dominio pode demorar alguns minutos a ficar totalmente acessivel."

2. Para dominios com Cloudflare proxy (record_type `subdomain`), considerar `dns_ok` como suficiente e marcar como `active` quando o DNS esta configurado, pois a reachability depende do Worker estar corretamente deployado (fora do controlo desta app).

### `src/components/settings/DomainSettings.tsx`

3. Atualizar a mensagem amarela do estado `dns_ok` (linha ~170) — substituir "Certifique-se de que o proxy está configurado corretamente" por "O DNS está correto. O domínio pode demorar alguns minutos a ficar acessível."

### `supabase/functions/verify-dns/index.ts`

4. Para dominios Cloudflare-proxied (quando temos A records proxied), tratar como `active` em vez de `dns_ok`, pois a reachability check falha por causa do Worker e nao por problema de DNS.

## Resumo tecnico

- Linha 119 de `useDomains.ts`: mudar toast text
- Linha ~148 de `verify-dns/index.ts`: quando records sao `A (proxied)` e DNS configured, marcar status como `active` 
- Linha ~170 de `DomainSettings.tsx`: mudar texto do aviso amarelo

