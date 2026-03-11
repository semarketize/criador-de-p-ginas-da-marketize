

## PageForge — Construtor de Landing Pages para PMEs

### Visão Geral
Um editor visual de landing pages com drag-and-drop, geração por IA, templates prontos, e publicação com URL público, exportação HTML e domínio personalizado. Interface minimalista, fria e precisa — inspirada no Linear e Notion.

---

### 1. Autenticação e Dashboard
- **Login/Registo** com email via Supabase Auth
- **Dashboard** com lista de páginas criadas (cards com thumbnail, nome, status publicado/rascunho, data)
- Botão "Nova Página" como ação principal
- Ações: duplicar, eliminar, renomear páginas

### 2. Fluxo de Criação (Onboarding de Página)
Ao criar nova página, 3 opções (sem tela em branco):
1. **🤖 Descrever à IA** (opção mais proeminente) — briefing guiado ou texto livre
2. **📋 Escolher Template** — galeria de 4-6 templates profissionais pré-construídos
3. **🧱 Construir do Zero** — começa com uma secção Hero vazia

### 3. Editor Visual (Core)
**Layout:**
- **Barra lateral esquerda (240px):** lista de secções/camadas da página, reordenáveis por drag-and-drop
- **Canvas central:** pré-visualização ao vivo da landing page, WYSIWYG
- **Barra superior:** undo/redo, pré-visualização mobile/desktop, guardar, publicar

**Edição contextual (sem barra lateral direita):**
- Clicar num texto → popover flutuante com bold/itálico/link/cor
- Clicar num botão → popover para editar texto, link e estilo
- Clicar numa imagem → opção de upload ou escolha de stock
- Clicar numa secção → painel com opções de fundo, padding, visibilidade

**Adicionar secções:**
- Botão "+" entre secções no canvas
- Abre seletor com os 6 tipos de secção, cada um com 2-3 variantes visuais

### 4. Secções Disponíveis (6 Tipos)
Cada secção tem variantes pré-desenhadas:
1. **Hero** — título grande, subtítulo, CTA, imagem/vídeo opcional
2. **Features** — grelha de 3-4 ícones com título e descrição
3. **CTA (Call to Action)** — bloco de destaque com botão
4. **Testimonials** — citações com avatar e nome
5. **FAQ** — acordeão de perguntas e respostas
6. **Footer** — links, copyright, redes sociais

### 5. Sistema de Design por Página
O utilizador não escolhe fontes/cores por elemento — escolhe para a página inteira:
- **4-5 paletas de cores** pré-definidas (pode personalizar a cor primária)
- **3 pares de fontes** (Display + Body)
- Isto garante consistência visual automática

### 6. Geração por IA (Lovable AI Gateway)
**Fluxo 1 — Briefing guiado:**
A IA faz 3-4 perguntas (nome do negócio, o que vende, público-alvo, tom desejado) e gera a página completa com copy, secções ordenadas e sugestões de imagem.

**Fluxo 2 — Texto livre:**
O utilizador cola ou escreve informações e a IA gera a estrutura.

**Funcionalidades IA no editor:**
- Reescrever texto selecionado
- Sugerir copy alternativa para CTAs
- Gerar secções adicionais baseadas no contexto

### 7. Publicação e Exportação
- **Publicar com URL público:** cada página fica acessível em `app.com/p/{slug}`
- **Exportar HTML:** download de ficheiro HTML autónomo com CSS inline
- **Domínio personalizado:** campo para configurar CNAME (instruções ao utilizador)

### 8. Base de Dados (Supabase)
- **Tabelas:** users (via auth), pages (id, user_id, title, slug, content JSON, theme, status, published_at), page_versions (histórico)
- **Storage:** bucket para imagens uploaded pelos utilizadores
- **Edge Functions:** geração IA, renderização HTML para exportação
- **RLS:** cada utilizador só acede às suas páginas

### 9. Design e Interação
- Interface 95% acromática com azul `hsl(220 90% 55%)` apenas para ações primárias
- Fontes: Figtree para UI, Sora para títulos nos templates
- Animações subtis com spring (`duration: 0.4, bounce: 0`)
- Sombras em camadas em vez de bordas
- Border radius: 6px (UI), 12px (cards/containers)
- Responsive: editor otimizado para desktop, páginas publicadas responsive

