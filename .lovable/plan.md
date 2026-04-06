

# Marcar "Domínio Personalizado" como "Em Breve"

## O que muda

Substituir todo o conteúdo interativo da tab **Domínio** nas Definições por um card simples com badge "Em Breve", uma descrição do que a funcionalidade fará, e os controles desativados. O código backend (hooks, edge functions, tabela) permanece intacto.

## Implementação

### Ficheiro: `src/components/settings/DomainSettings.tsx`

Substituir o conteúdo do componente por um layout simplificado:

1. **Badge "Em Breve"** no topo com ícone de globo
2. **Descrição** explicando que em breve será possível conectar domínios personalizados
3. **Lista de funcionalidades previstas** (bullet points): conectar domínio próprio, SSL automático, página raiz configurável, suporte a subdomínios
4. **Formulário de domínio desativado** (visualmente presente mas com inputs `disabled` e botão desativado) — para dar uma ideia visual do que virá
5. Remover toda a lógica de polling, verificação DNS e interação ativa

O componente deixará de chamar os hooks `useDomains`, `useSaveDomain`, `useDeleteDomain`, `useVerifyDomain`, `useUpdateDomainPage` — ficará puramente visual/estático.

### Ficheiros inalterados
- `src/hooks/useDomains.ts` — mantém-se
- `supabase/functions/verify-dns/index.ts` — mantém-se
- Tabela `custom_domains` — mantém-se

