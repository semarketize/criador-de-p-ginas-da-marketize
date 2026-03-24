

# Plan: Rebrand para "Construtor de Sites da Marketize"

## Alterações

Substituir todas as referências institucionais ("PageForge", "Lovable App", etc.) pelo nome **Construtor de Sites da Marketize**.

| Ficheiro | O que muda |
|----------|-----------|
| `index.html` | `<title>`, `og:title`, `twitter:title`, `og:description`, `twitter:description`, `meta description`, `meta author` — tudo para "Construtor de Sites da Marketize" |
| `src/pages/Auth.tsx` | Título "PageForge" → "Marketize" + subtítulo ajustado |
| `src/pages/Dashboard.tsx` | Header "PageForge" → "Marketize" |
| `src/index.css` | Comentário "PageForge custom tokens" → "Marketize custom tokens" |

4 ficheiros, apenas texto/strings — sem mudança de lógica.

