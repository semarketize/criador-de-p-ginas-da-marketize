# Auditoria do deploy `pages.semarketize.com` (Vercel)

A aplicação **carrega e mostra o login** corretamente (HTML, CSS, JS e Supabase Auth funcionam). O problema é que **várias funcionalidades vão falhar silenciosamente** porque o backend não reconhece este domínio. Abaixo está o diagnóstico e o plano de correção.

---

## Problemas encontrados

### 1. 🚨 CORS bloqueia TODAS as edge functions a partir deste domínio (crítico)
Em `supabase/functions/_shared/cors.ts`, o `STATIC_ORIGINS` só permite:
- `https://page-pal-ai-25.lovable.app`
- `https://id-preview--…lovable.app`
- `localhost`

`https://pages.semarketize.com` **não está na lista**, e a tabela `custom_domains` está vazia (não é resolvido dinamicamente). Resultado: o preflight devolve `Access-Control-Allow-Origin: ""` e o browser bloqueia tudo o que depende de edge functions:

| Função | O que deixa de funcionar |
|---|---|
| `generate-page` | Gerar página com IA (wizard 10 passos) |
| `improve-section` | Melhorar secção com IA |
| `generate-bg-image` | Gerar imagens de fundo com IA |
| `generate-static-html` | Publicar (gerar HTML estático no CDN) |
| `submit-form` | Receber leads dos formulários |
| `track-view` | Contar visualizações / analytics |
| `app-context` | Contexto inicial da app |
| `admin-users` | Painel Super Admin |
| `verify-dns` | Verificar domínios personalizados |
| `serve-page` | Servir páginas publicadas via domínio próprio |

→ **Os utilizadores conseguem entrar mas não conseguem criar, melhorar, publicar nem receber dados.**

### 2. ⚠️ Redirect URLs de Auth provavelmente não incluem o domínio
- Recuperação de password (`/reset-password`) envia link de e-mail para o `Site URL` configurado no Supabase Auth (provavelmente `lovable.app`), não para `pages.semarketize.com`.
- Login via Google (se ativo) falha por `redirect_uri_mismatch`.

### 3. ⚠️ SEO / canonical apontam para o domínio antigo
Hardcoded em vários sítios para `https://page-pal-ai-25.lovable.app`:
- `index.html` → `<link rel="canonical">`, `og:url`, JSON-LD (`Organization`, `WebSite`)
- `public/sitemap.xml` → ambas URLs
- `public/robots.txt` → linha `Sitemap:`

Impacto: Google indexa o domínio errado, social previews mostram URL errado, sitemap inválido.

### 4. ℹ️ CSP no `index.html`
Está correta para Supabase, Lovable AI, GA e FB Pixel. Não bloqueia nada do que está atualmente em uso. Sem ação.

### 5. ℹ️ Página de login mostra "Apenas o super-administrador pode criar novas contas"
Funciona como esperado, é a regra de negócio. Não é bug.

---

## Plano de correção

### Passo 1 — Desbloquear edge functions para `pages.semarketize.com`
Editar `supabase/functions/_shared/cors.ts` e adicionar à lista `STATIC_ORIGINS`:
- `https://pages.semarketize.com`
- `https://www.pages.semarketize.com` (defensivo)
- Opcionalmente, qualquer subdomínio de preview da Vercel que esteja a usar (ex.: `https://*.vercel.app` — atenção: o código atual usa comparação exata, terá de ser ajustado ou enumerado).

Deploy automático de todas as funções afetadas.

### Passo 2 — Atualizar URLs de SEO para o domínio de produção
- `index.html`: trocar todas as ocorrências de `https://page-pal-ai-25.lovable.app/` por `https://pages.semarketize.com/` (canonical, og:url, JSON-LD).
- `public/sitemap.xml`: idem.
- `public/robots.txt`: linha `Sitemap:` idem.

### Passo 3 — Configurar Auth no Supabase (ação fora do código)
Necessário fazer manualmente no painel Lovable Cloud → Auth → URL Configuration:
- **Site URL:** `https://pages.semarketize.com`
- **Additional Redirect URLs:** adicionar `https://pages.semarketize.com/**` (e manter os de preview).

Sem isto, reset password e (se ativo) Google OAuth ficam partidos.

### Passo 4 — Validação
Após o deploy:
1. Login → OK (já confirmado).
2. Criar página via wizard de IA → deve gerar sem erro CORS.
3. Publicar uma página → static HTML aparece.
4. Submeter um formulário de teste → registo em `form_submissions`.
5. Pedir reset de password → e-mail aponta para `pages.semarketize.com/reset-password`.

---

## Notas técnicas
- O ficheiro `vite.config.ts` injeta as chaves do Supabase como fallback, portanto mesmo sem as env vars na Vercel a app arranca — por isso o branco anterior já não acontece. ✅
- A tabela `custom_domains` está vazia: `pages.semarketize.com` **não** está a ser usado como domínio de páginas publicadas servidas pela edge function `serve-page`, é apenas o domínio da **aplicação/editor**. Se mais tarde quiser servir páginas finais aqui também, há um setup adicional.
- Riscos da alteração: nenhum — apenas amplia a allowlist e corrige URLs estáticas.
