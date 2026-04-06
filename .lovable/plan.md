

# Adicionar suporte a Google Tag Manager (GTM)

## Alterações

### 1. `src/types/editor.ts` — Adicionar campo `gtmId`
- Adicionar `gtmId?: string` à interface `PageSeo`

### 2. `src/components/editor/SeoSettings.tsx` — Campo de input GTM
- Adicionar input para "Google Tag Manager ID" com placeholder "GTM-XXXXXXX" entre o GA e o final do formulário
- Usar a mesma função `sanitizeTrackingId` existente

### 3. `src/pages/PublicPage.tsx` — Injeção dinâmica do GTM
- No `useEffect` existente de tracking, adicionar injeção do script GTM no `<head>` e do `<noscript>` iframe no `<body>` quando `gtmId` estiver definido
- Limpar ao desmontar

### 4. `src/lib/exportHtml.ts` — GTM no HTML exportado
- Adicionar script GTM no `<head>` (antes do `</head>`)
- Adicionar `<noscript><iframe>` do GTM no início do `<body>`
- Mesma validação de segurança (`safeId` regex) já usada para FB Pixel e GA

