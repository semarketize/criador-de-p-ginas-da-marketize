

## Funcionalidades para Tornar o Construtor Mais Robusto

Analisei o estado atual do projeto e a referência do Great Pages. O construtor já tem: 6 tipos de secção com variantes, painel de propriedades, upload de imagens, geração por IA, exportação HTML, temas e drag-and-drop. Aqui estão as funcionalidades que faltam, organizadas por prioridade:

---

### 1. Novos Tipos de Secção (Alto Impacto)
Atualmente existem apenas 6 tipos. Builders profissionais oferecem 15+:

| Novo Tipo | Descrição |
|-----------|-----------|
| **Header/Navbar** | Barra de navegação fixa com logo, links e CTA |
| **Pricing/Planos** | Tabela de preços com 2-4 planos comparativos |
| **Gallery/Galeria** | Grid de imagens com lightbox |
| **Contact/Formulário** | Formulário de contacto funcional (nome, email, mensagem) |
| **Stats/Números** | Contadores animados (ex: +500 clientes, 10 anos) |
| **Team/Equipa** | Cards com foto, nome e cargo dos membros |
| **Logo Bar** | Faixa de logos de parceiros/clientes |
| **Video** | Secção de vídeo embed (YouTube/Vimeo) |
| **Divider/Separador** | Separadores visuais (linhas, ondas, ângulos) |

**Implementação**: Novos types em `editor.ts`, novos componentes em `sections/`, novos painéis em `properties/`, e suporte na exportação HTML.

---

### 2. Undo/Redo (Alto Impacto)
Histórico de alterações com Ctrl+Z/Ctrl+Y. Stack de estados com limite de 50 entradas. Essencial para qualquer editor.

---

### 3. Duplicar Secções (Rápido)
Botão na sidebar para duplicar uma secção existente com todo o conteúdo. Simples mas muito útil.

---

### 4. Formulário de Contacto Funcional (Alto Impacto)
Secção de formulário que guarda submissões na base de dados. Inclui:
- Tabela `form_submissions` no backend
- Notificação por email (via edge function)
- Painel no dashboard para ver submissões recebidas

---

### 5. Preview Responsivo Melhorado
Adicionar breakpoint de tablet (768px) ao toggle desktop/mobile existente. Adicionar zoom slider no canvas.

---

### 6. Autosave
Guardar automaticamente a cada 30 segundos quando há alterações pendentes. Indicador visual "Guardado" / "A guardar...".

---

### 7. SEO e Meta Tags
Painel global (não por secção) para configurar:
- Meta title, description
- Open Graph image
- Favicon URL
- Google Analytics ID

---

### 8. Domínio Personalizado com Instruções
Secção nas definições da página com instruções de CNAME para o utilizador apontar o seu domínio.

---

### 9. Biblioteca de Blocos Salvos (como na imagem Great Pages)
Permitir ao utilizador guardar uma secção configurada como "bloco reutilizável" para usar noutras páginas. Tabela `saved_blocks` no backend.

---

### 10. Animações de Entrada
Opção no painel de estilo para adicionar animações (fade-in, slide-up, zoom) quando a secção entra no viewport.

---

### Recomendação de Prioridade

Para máximo impacto com esforço razoável, sugiro implementar em fases:

**Fase 1** (próximo passo): Novos tipos de secção (Pricing, Contact, Stats, Logo Bar) + Duplicar secções + Autosave

**Fase 2**: Undo/Redo + Formulário funcional com submissões + SEO/Meta tags

**Fase 3**: Biblioteca de blocos + Animações + Preview melhorado

Qual fase ou funcionalidade específica gostaria de implementar primeiro?

