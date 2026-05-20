## Objetivo
Substituir o wireframe genérico ("6 secções") nos cards do Dashboard por um screenshot real da landing page, capturado automaticamente quando a página é publicada.

## Como vai funcionar
1. Ao publicar (ou republicar) uma página, a edge function `generate-static-html` — que já corre nesse momento — pede um screenshot da URL pública à API gratuita **microlink.io** (sem chave necessária, ~50 capturas/dia por IP do servidor, suficiente para começar).
2. O screenshot é descarregado e gravado no bucket `page-assets` (já existe e é público), em `thumbnails/{page_id}.jpg`.
3. O URL público é guardado numa nova coluna `pages.thumbnail_url`.
4. O card do Dashboard mostra `<img src={page.thumbnail_url}>` quando existe; senão mantém o wireframe atual como fallback (rascunhos / páginas antigas).
5. Adicionar botão discreto "Atualizar miniatura" no menu de cada card (regenera on-demand chamando a mesma função).

## Alterações técnicas

### Base de dados (migration)
- `ALTER TABLE pages ADD COLUMN thumbnail_url text;`
- `ALTER TABLE pages ADD COLUMN thumbnail_updated_at timestamptz;`
- Política de storage: confirmar que `page-assets` permite INSERT/UPDATE pelo service role (já é o caso via edge function).

### Edge function `generate-static-html`
- Após gerar/guardar o HTML, se `status = 'published'`:
  - Construir URL pública: `https://{slug}.semarketize.com` (ou domínio custom se existir).
  - Chamar `https://api.microlink.io/?url=...&screenshot=true&viewport.width=1280&viewport.height=800&meta=false&embed=screenshot.url` para obter a imagem.
  - Fazer upload para `page-assets/thumbnails/{page_id}.jpg` (upsert).
  - `UPDATE pages SET thumbnail_url = ..., thumbnail_updated_at = now() WHERE id = ...`.
- Falhas de captura não bloqueiam a publicação (try/catch silencioso, log).

### Edge function nova (opcional, mesma lógica): `regenerate-thumbnail`
- Recebe `page_id`, valida ownership via JWT + `pages.user_id = auth.uid()`, executa só o passo de screenshot. Permite o botão "Atualizar miniatura" sem republicar.

### Frontend
- `src/pages/Dashboard.tsx` (linhas 200-224): se `page.thumbnail_url` existir, renderizar `<img class="absolute inset-0 w-full h-full object-cover object-top">` em vez do wireframe. Manter o badge "N secções" como overlay no canto.
- Adicionar item "Atualizar miniatura" no `DropdownMenu` do card (chama `supabase.functions.invoke('regenerate-thumbnail', { body: { page_id } })` e invalida o query `['pages']`).
- Mostrar skeleton enquanto `thumbnail_updated_at` é null mas página está publicada (capturando pela primeira vez).

### Tipos
- `src/integrations/supabase/types.ts` é regenerado automaticamente após a migration.
- `Page` em `src/types/editor.ts`: adicionar `thumbnail_url?: string | null`.

## Limitações conhecidas
- Microlink free tier limita por IP — se atingir limite, captura falha silenciosamente e o card mostra fallback. Caso o volume cresça, podemos migrar para ScreenshotOne / urlbox (requer secret).
- Rascunhos não têm URL pública, logo não terão screenshot — continuam com wireframe.

## Fora de scope
- Capturar versões mobile separadas.
- Histórico de versões de thumbnail.
- Regeneração automática periódica.