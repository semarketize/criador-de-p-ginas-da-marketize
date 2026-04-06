

# Melhorar Configuração de Domínio Personalizado

## Resumo
Redesenhar o tab "Domínio" na página de Definições para ser mais intuitivo, com guia passo-a-passo visual, suporte a subdomínios, e validação de formato do domínio inserido.

## Alterações

### 1. Redesenhar o tab Domínio em `src/pages/Settings.tsx`
Substituir o conteúdo atual do tab por uma experiência mais completa:

- **Campo de input para domínio** com validação de formato (aceita `meusite.com`, `www.meusite.com`, `blog.meusite.com`)
- **Seletor de tipo de registo**: Toggle entre "Domínio raiz" (registo A) e "Subdomínio" (registo CNAME), que muda automaticamente as instruções exibidas
- **Guia visual passo-a-passo** com stepper numerado e ícones, separado em 3 passos claros:
  1. Inserir domínio/subdomínio
  2. Configurar DNS no registrador (com instruções específicas para A ou CNAME)
  3. Aguardar propagação e SSL automático
- **Tabela de registos DNS** formatada de forma clara com colunas Tipo | Nome | Valor e botão de copiar em cada linha
- **Guias por registrador** — Accordion com instruções específicas para GoDaddy, Cloudflare, Namecheap e "Outro"
- **Secção de subdomínios** com explicação clara: "Use um registo CNAME em vez de A para subdomínios como `blog.seusite.com` ou `loja.seusite.com`"
- **Indicador de status** com badge (Pendente / Verificando / Ativo / Erro)
- **FAQ inline** com accordion: "Quanto tempo demora?", "Posso usar Cloudflare proxy?", "Como adicionar www?"

### 2. Componente separado `DomainSettings.tsx`
Extrair a lógica do domínio para `src/components/settings/DomainSettings.tsx` para manter o Settings.tsx limpo.

### 3. Sem alterações de backend
A configuração de domínios é informativa/educacional — orienta o utilizador a configurar DNS no seu registrador. Não requer tabelas ou edge functions novas.

## Detalhes Técnicos
- Validação de domínio com regex: `/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/`
- Componentes UI usados: Card, Accordion, Badge, Tabs, Input, Button
- Toda a UI em português

