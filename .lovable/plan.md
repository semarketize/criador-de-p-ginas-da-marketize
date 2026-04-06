

# Domínios Personalizados Multi-Tenant

## Realidade Técnica

O Lovable hosting não suporta domínios arbitrários — só serve conteúdo para domínios adicionados manualmente no painel do projeto. Para que clientes usem os seus próprios domínios (de qualquer registrador), é necessária uma camada de proxy externa.

A solução mais prática: uma **Edge Function que serve o HTML da página** + um **Cloudflare Worker (gratuito) como proxy universal** que os clientes apontam via CNAME/A record.

```text
Cliente (qualquer registrador)
  │
  │  CNAME → proxy.semarketize.com
  │  (ou A record → IP do Cloudflare)
  │
  ▼
Cloudflare Worker (sua conta, gratuito)
  │
  │  Lê hostname → chama Edge Function
  │
  ▼
Edge Function "serve-page"
  │
  │  Busca domínio → page_id → gera HTML
  │
  ▼
HTML completo da página servido
```

## Alterações

### 1. Migração — Adicionar `page_id` à tabela `custom_domains`
- Coluna `page_id UUID REFERENCES pages(id)` (nullable inicialmente)
- Permite associar cada domínio a uma página específica

### 2. Edge Function `serve-page`
- Recebe o hostname via query param ou header
- Busca na tabela `custom_domains` qual `page_id` está associado
- Carrega o conteúdo da página e gera HTML completo (reutilizando lógica de `exportHtml.ts`)
- Retorna o HTML com headers corretos (`Content-Type: text/html`)
- Sem autenticação (público) — usa service role key internamente

### 3. UI — Associar domínio a página
- No `DomainSettings.tsx`, adicionar dropdown para selecionar qual página o domínio deve servir
- Mostrar instruções claras: "Aponte o CNAME do seu domínio para `proxy.semarketize.com`"
- Atualizar `useDomains.ts` com o campo `page_id`

### 4. Cloudflare Worker (instruções + código)
- Criar um Worker simples na sua conta Cloudflare (plano gratuito)
- O Worker lê o `Host` header, chama a Edge Function `serve-page`, e devolve o HTML
- Os clientes apontam CNAME para o domínio do Worker (ex: `proxy.semarketize.com`)
- Fornecer o código do Worker pronto para copiar e configurar

## Limitações e Notas
- O Cloudflare Worker é gratuito até 100k requests/dia — suficiente para começar
- SSL é automático no Cloudflare para domínios com proxy ativo
- Precisa de uma conta Cloudflare sua (gratuita) para hospedar o Worker
- Esta é a única forma de fazer routing de domínios arbitrários sem um VPS próprio

## Detalhes Técnicos
- A Edge Function `serve-page` usa `SUPABASE_SERVICE_ROLE_KEY` para ler dados sem autenticação do visitante
- O HTML gerado inclui CSS inline, SEO tags e tracking scripts
- O Worker adiciona cache headers para performance
- A política RLS de `pages` já permite SELECT em páginas publicadas (`status = 'published'`)

