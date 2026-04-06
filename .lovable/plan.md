

# Adicionar instrução sobre páginas publicadas nos domínios personalizados

## Alterações

### 1. `src/components/settings/DomainSettings.tsx`

- **Aviso quando não há páginas publicadas**: Antes do formulário de domínio (ou no info banner), mostrar um alerta amarelo/informativo quando `publishedPages.length === 0` a dizer: "Para utilizar um domínio personalizado, precisa de ter pelo menos uma página publicada. Publique uma página primeiro no editor."
- **Bloquear o botão "Guardar"** quando não existem páginas publicadas, para evitar que o utilizador adicione domínios sem ter conteúdo para servir.
- **Atualizar o info banner** (linha 130-138) para mencionar que é necessário ter páginas publicadas.

### 2. `supabase/functions/serve-page/index.ts`

- Quando o domínio existe mas não tem `page_id` definido **e** o utilizador não tem nenhuma página publicada, servir uma **página de erro branded da Marketize** com a mensagem: "Este domínio ainda não possui páginas publicadas. O proprietário precisa publicar uma página para que o conteúdo fique disponível."
- Página de erro com estilo simples, logo/nome "Marketize", fundo limpo, texto centralizado.

### Ficheiros a alterar
- `src/components/settings/DomainSettings.tsx` — aviso + bloqueio do botão
- `supabase/functions/serve-page/index.ts` — página de erro branded

