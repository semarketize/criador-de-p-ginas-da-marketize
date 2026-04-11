

## Security Headers — Plano de Implementação

### O que são Security Headers

São cabeçalhos HTTP que o servidor envia ao navegador para ativar proteções contra ataques como clickjacking, XSS, sniffing de conteúdo e injeção de scripts maliciosos. Sem eles, o navegador usa comportamentos permissivos por defeito.

### Headers a adicionar

| Header | Valor | Proteção |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Impede o navegador de adivinhar o tipo de ficheiro |
| `X-Frame-Options` | `DENY` | Impede que o site seja embutido em iframes (clickjacking) |
| `X-XSS-Protection` | `1; mode=block` | Ativa filtro XSS do navegador |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limita dados enviados no cabeçalho Referer |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Desativa APIs sensíveis não utilizadas |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Força HTTPS durante 1 ano |
| `Content-Security-Policy` | Policy restritiva (ver abaixo) | Controla que scripts/estilos/imagens podem ser carregados |

### Onde aplicar

**Duas áreas distintas:**

1. **Aplicação principal (editor/dashboard)** — Via `vite.config.ts` custom headers para dev, e via meta tags no `index.html` para produção (Lovable hosting não dá controlo direto sobre headers do servidor estático, então usamos `<meta http-equiv>` para CSP).

2. **Páginas publicadas (serve-page)** — Diretamente nos `Response` headers da Edge Function `serve-page/index.ts`, onde temos controlo total.

### Ficheiros a modificar

- **`index.html`** — Adicionar meta tag CSP para a aplicação principal
- **`supabase/functions/serve-page/index.ts`** — Adicionar security headers a todas as respostas HTML
- **`supabase/functions/_shared/securityHeaders.ts`** — Novo ficheiro utilitário com os headers partilhados

### CSP para páginas publicadas (serve-page)

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
img-src 'self' data: https: blob:;
font-src 'self' https://fonts.gstatic.com;
connect-src 'self' https://*.supabase.co https://www.google-analytics.com;
frame-ancestors 'none';
```

A CSP permite `unsafe-inline` para estilos/scripts porque o HTML gerado usa inline styles extensivamente e pode incluir scripts de analytics (GTM, Facebook Pixel).

### CSP para a aplicação principal (index.html)

Mais permissiva porque a app React precisa de `unsafe-inline` e ligações a vários serviços (Supabase, AI gateway, storage).

### Nota sobre X-Frame-Options

Para o `serve-page`, usamos `SAMEORIGIN` em vez de `DENY` para permitir que o editor pré-visualize as páginas em iframe, mas bloquear embeds externos.

