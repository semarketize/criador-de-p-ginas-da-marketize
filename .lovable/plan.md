

# Briefing Estratégico para Geração de Copy com IA

## Situação Atual

O wizard de criação com IA já recolhe 5 campos (tipo de negócio, detalhes, público-alvo, tom, nº de secções). Isto é insuficiente para gerar copy estrategicamente alinhada com os objetivos do negócio.

## O Que Vai Mudar

Expandir o wizard de 6 para 9 passos, adicionando campos estratégicos que alimentam um prompt muito mais rico para a IA.

### Novos Passos do Wizard

| Passo | Atual | Novo |
|-------|-------|------|
| 1 | Tipo de negócio | (mantém) |
| 2 | Nome + detalhes | (mantém) |
| 3 | Público-alvo | (mantém) |
| 4 | — | **Proposta de valor** — O que torna o negócio único? Diferenciadores. |
| 5 | — | **Objetivo da página** — Gerar leads, vender, marcar consultas, informar, etc. |
| 6 | — | **Palavras-chave e concorrência** — Keywords principais, nome de 1-2 concorrentes (opcional). |
| 7 | Tom de comunicação | (mantém) |
| 8 | Estrutura/secções | (mantém) |
| 9 | Resumo | (mantém, com novos campos) |

### Ficheiros a Alterar

1. **`src/components/editor/NewPageDialog.tsx`**
   - Adicionar 3 novos passos ao wizard (proposta de valor, objetivo, keywords)
   - Novos estados: `valueProposition`, `pageGoal`, `keywords`
   - Atualizar `AIWizardStep` de 6 para 9
   - Atualizar barra de progresso, navegação e resumo

2. **`supabase/functions/generate-page/index.ts`**
   - Enriquecer o `SYSTEM_PROMPT` com instruções para usar a proposta de valor, objetivo e keywords na geração da copy
   - O prompt do utilizador passa a incluir todos os campos estratégicos

### Novos Campos (UI)

- **Proposta de valor**: Textarea — "Qual é o principal benefício que oferece? O que o diferencia?"
- **Objetivo da página**: Seleção múltipla com opções (Gerar leads, Vender produto/serviço, Marcar consultas, Aumentar notoriedade, Captar emails)
- **Keywords/Concorrência**: Input para palavras-chave + input opcional para concorrentes

### Impacto no Prompt da IA

O prompt enviado ao `generate-page` passará de ~5 linhas para ~10 linhas com contexto estratégico, resultando em copy mais direcionada e persuasiva.

