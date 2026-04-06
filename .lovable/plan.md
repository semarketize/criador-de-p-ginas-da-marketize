
Diagnóstico provável

- O erro 522 significa: o DNS resolve e a Cloudflare atende o pedido, mas a Cloudflare não consegue obter resposta do servidor de origem a tempo.
- Isso indica que o problema mais provável não está na “página raiz” nem na publicação da página. Se o pedido estivesse a chegar ao `serve-page`, a app devolveria HTML (página publicada ou erro branded), não um 522 da Cloudflare.
- O motivo de o painel dizer que “está tudo ok” é um falso positivo na verificação atual: em `supabase/functions/verify-dns/index.ts`, subdomínios proxied pela Cloudflare são marcados como `active` só porque o DNS resolve via proxy, mesmo quando `reachable = false`.
- O log disponível do `serve-page` não mostra tráfego real a entrar; isso reforça que o pedido pode estar a falhar antes de chegar à função que serve as páginas.

O que pode estar a acontecer

1. O `teste.semarketize.com` está a resolver para a Cloudflare corretamente, mas o origin por trás de `proxy.semarketize.com` não está a responder.
2. O proxy/worker externo responsável por encaminhar o domínio para `serve-page` pode estar indisponível, mal configurado, ou a exceder timeout.
3. Pode haver um problema de forwarding do `hostname/path` no proxy externo, mas o 522 sugere principalmente falha de conexão/timeout upstream.
4. A app está a confundir “DNS correto” com “site funcional”.

Plano de correção

1. Corrigir a lógica de verificação em `supabase/functions/verify-dns/index.ts`
- Deixar de marcar automaticamente domínios Cloudflare-proxied como `active` quando `reachable` for falso.
- Criar um estado específico, por exemplo `origin_unreachable` ou `proxy_error`, para casos em que:
  - o DNS está correto
  - mas o pedido HTTP falha ou devolve erro 522/523/524

2. Atualizar a UI em `src/hooks/useDomains.ts` e `src/components/settings/DomainSettings.tsx`
- Mostrar badge/mensagem clara como:
  - “DNS correto, mas a origem/proxy não está a responder”
- Remover a sensação de que o domínio está totalmente ativo quando ainda existe 522.

3. Melhorar o diagnóstico em `supabase/functions/serve-page/index.ts`
- Adicionar logs mínimos de entrada (`hostname`, `path`) e um header de resposta identificável.
- Isso permite distinguir:
  - “o pedido chegou à função”
  - vs “o pedido nunca chegou e morreu no proxy/origin”

4. Validar a arquitetura externa do proxy
- Rever o componente externo que responde por `proxy.semarketize.com` e encaminha para a função.
- Sem esse layer funcional, qualquer domínio customizado continuará a dar 522 mesmo com DNS correto e páginas publicadas.

5. Corrigir uma inconsistência secundária
- Em `src/components/settings/DomainSettings.tsx`, domínios raiz estão a ser instruídos a usar `CNAME`.
- Em `src/hooks/useDomains.ts`, a verificação de domínios raiz ainda usa tipo `A`.
- Isso não parece ser a causa do `teste.semarketize.com` (subdomínio), mas deve ser alinhado para evitar problemas futuros.

Resumo técnico

- Falso positivo atual: `verify-dns` considera “proxied = active” mesmo com `reachable: false`
- Evidência de que não é a página: `serve-page` já tem lógica para devolver páginas e erros branded; 522 acontece antes disso
- Causa mais provável: timeout no origin/proxy externo atrás de `proxy.semarketize.com`, fora da lógica de renderização da página

Resultado esperado após a correção

- O painel deixa de mostrar “Ativo” quando o domínio ainda devolve 522
- O estado passa a refletir a realidade: “DNS OK, mas origin/proxy indisponível”
- Fica muito mais claro se o problema está na app ou na infraestrutura de proxy externa
