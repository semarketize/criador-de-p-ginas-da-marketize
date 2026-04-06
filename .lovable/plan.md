# Analise Comparativa: O que falta vs Elementor/GreatPages

## O que o sistema JA TEM (bem implementado)

- 10+ tipos de secoes template com variantes
- Seccao em branco com elementos livres (texto, heading, imagem, botao, video, icone, colunas, separador, espacador)
- Tipografia granular (cor, tamanho, alinhamento, peso) em todas as secoes
- Upload de imagem de fundo com overlays
- Sistema de colunas (6 layouts)
- Drag & drop de elementos (dentro e entre secoes)
- Undo/Redo (50 estados)
- Autosave a cada 30s
- Preview desktop/mobile
- Temas globais (5 paletas, 3 familias de fontes)
- Geracao de pagina com IA (wizard guiado)
- Melhoria de secao com IA
- Exportacao HTML + publicacao
- Animacoes por secao (fade, slide, bounce, zoom, shake)

---

## O que FALTA (priorizado por impacto para usuario de baixa maturidade digital)

### Prioridade Alta — Essencial para paridade com Elementor/GreatPages

**1. Galeria de Templates de Secao Visuais**
O que e: Ao adicionar uma secao, em vez de ver apenas "Hero", "Features" etc., o usuario ve miniaturas visuais dos diferentes layouts/variantes. Ex: "Hero com imagem a direita", "Hero centralizado com video", "Features em 3 colunas com icones".
Por que: Usuario de baixa maturidade nao sabe o que "CTA" ou "variant: split" significa. Precisa VER o resultado antes de escolher.

**2. Responsividade Real por Elemento**
O que e: Atualmente o preview mobile so encolhe a largura, mas nao ha controles para esconder elementos no mobile, ajustar tamanhos de fonte por breakpoint, ou mudar layout de colunas para empilhado.
Implementacao: Adicionar `mobileStyle?: ElementStyle` e `mobileHidden?: boolean` a cada elemento, e `mobileFontSize?` nos TextStyle.

**3. Navbar / Menu de Navegacao**  
O que e: Nao existe secao de navegacao/header com logo e menu. Todo site profissional precisa de um.  
Implementacao: Nova secao `navbar` com logo, links de navegacao, e CTA. Sticky opcional. Hamburguer no mobile.

**5. SEO e Meta Tags por Pagina**
O que e: Nao ha campo para definir meta title, meta description, og:image, favicon por pagina. Essencial para partilha em redes sociais e Google.
Implementacao: Adicionar campos SEO no painel de settings da pagina (no editor).

**6. Copiar/Colar Secoes e Elementos**
O que e: Nao da para copiar o estilo de um elemento e aplicar noutro, nem duplicar um elemento individual dentro da mesma secao.
Implementacao: Botoes "Duplicar" e "Copiar estilo" no painel de propriedades do elemento.

### Prioridade Media — Diferenciacao e polimento

**7. Popup / Modal Builder**
O que e: Criar popups de captura de leads, avisos de cookies, ou ofertas que aparecem ao entrar na pagina, ao rolar, ou ao tentar sair.

**8. Countdown Timer / Elemento de Urgencia**
O que e: Elemento de contagem regressiva para lancamentos ou promocoes. Muito usado em GreatPages para paginas de vendas.

**9. Google Fonts Selector**
O que e: Atualmente so ha 3 familias de fonte. Permitir escolher entre dezenas de Google Fonts populares.

**10. Gradientes como Fundo de Secao/Elemento**
O que e: Alem de cor solida e imagem, permitir definir gradientes lineares/radiais como fundo.

**11. Integracao com Pixel (Facebook, Google Analytics, GTM)**
O que e: Campo para colar codigos de tracking que sao injetados no HTML publicado.

**12. Preview de Pagina Inteira (Full Preview)**
O que e: Botao para ver a pagina final num iframe/tab separado, sem os paineis do editor, simulando a experiencia real do visitante.

**13. Historico de Versoes**
O que e: Ver e restaurar versoes anteriores da pagina (como o Elementor faz com "Revisions").

### Prioridade Baixa — Nice to have

**14. Efeitos de Scroll (Parallax, Sticky)**
Parallax na imagem de fundo, elementos que ficam fixos ao rolar.

**15. Icones de Redes Sociais como Elemento**
Elemento dedicado com icones clicaveis de Instagram, Facebook, WhatsApp, TikTok, etc.

**16. Integracao com WhatsApp**
Botao flutuante de WhatsApp (muito usado no Brasil/Portugal).

**17. Multi-pagina / Navegacao entre Paginas**
Atualmente cada "pagina" e independente. Permitir agrupar paginas num "site" com navegacao partilhada.

**18. Custom CSS por Secao/Elemento**
Campo de CSS livre para utilizadores avancados.

---

## Recomendacao de Implementacao

Para maximo impacto com o publico-alvo (baixa maturidade digital), sugiro implementar nesta ordem:

1. **Navbar/Header** — Todo site precisa
2. **Galeria visual de templates de secao** — Experiencia de escolha intuitiva
3. **Preview full-page** — Ver resultado final facilmente
4. **SEO/Meta tags** — Essencial para publicacao real
5. **Formulario funcional** — Secao de contacto que realmente funciona
6. **Responsividade por elemento** — Sites mobile-first
7. **Botao WhatsApp** — Conversao imediata para negocios locais

Cada item e independente e pode ser implementado separadamente. Posso detalhar e implementar qualquer um deles.