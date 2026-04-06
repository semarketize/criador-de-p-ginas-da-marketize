

# Integração com Pixel do Facebook e Google Analytics

## Resumo

Adicionar campos no editor para o utilizador colar os IDs de tracking (Facebook Pixel e Google Analytics/GTM). Os scripts são injetados automaticamente nas páginas publicadas e no HTML exportado.

## Alterações

### 1. Tipo `PageSeo` → adicionar campos de tracking
**Ficheiro:** `src/types/editor.ts`
- Adicionar `facebookPixelId?: string` e `googleAnalyticsId?: string` à interface `PageSeo`

### 2. UI no painel SEO
**Ficheiro:** `src/components/editor/SeoSettings.tsx`
- Adicionar separador "Tracking & Analytics"
- Campo de input para Facebook Pixel ID (placeholder: "123456789012345")
- Campo de input para Google Analytics ID (placeholder: "G-XXXXXXXXXX")
- Textos de ajuda explicativos

### 3. Injeção na página pública
**Ficheiro:** `src/pages/PublicPage.tsx`
- No `useEffect` existente, injetar scripts do FB Pixel e GA no `<head>` quando os IDs estiverem definidos
- Limpar scripts ao desmontar o componente

### 4. Injeção no HTML exportado
**Ficheiro:** `src/lib/exportHtml.ts`
- Dentro do `<head>` do HTML gerado, incluir os scripts de FB Pixel e GA baseado nos campos `seo`
- FB Pixel: script `fbq('init', ID)` + noscript no `<body>`
- GA: script `gtag.js` com `gtag('config', ID)`

## Segurança
- Validar que os IDs contêm apenas caracteres alfanuméricos e hífens (prevenir injeção de scripts maliciosos)
- Usar sanitização antes de inserir no DOM

