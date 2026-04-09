

# Corrigir Edição de Elementos Extra em Secções Template

## Problema

Quando o utilizador adiciona elementos extra (título, texto, imagem, etc.) a uma secção template (Hero, Features, etc.), não consegue editá-los. O painel de propriedades ignora estes elementos porque só procura elementos dentro de secções "blank".

**Causa raiz:** `PropertiesPanel.tsx` linha 75 — `selectedElement` só pesquisa em `blankContent?.elements`, nunca em `extraElements` das secções template.

## Solução

### Ficheiro: `src/components/editor/PropertiesPanel.tsx`

1. **Encontrar o elemento seleccionado também nos `extraElements`** — Quando `selectedElementId` existe e a secção não é blank, pesquisar nos `extraElements`
2. **Mostrar `ElementProperties` para elementos extra** — Quando um extra element está seleccionado, renderizar o painel de edição com props de update e delete que actuam sobre o array `extraElements`
3. **Adicionar botão "Voltar à secção"** — Para o utilizador poder sair da edição do elemento e voltar ao painel da secção template

Alterações concretas:
- Criar variável `selectedExtraElement` que pesquisa em `extraElements` quando `selectedElementId` não é encontrado no blank
- No `renderContentPanel()`, adicionar um novo branch: se `selectedExtraElement` existe, mostrar `ElementProperties` com handlers de update/delete que operam sobre `extraElements`
- Handler de update: `onUpdateContent({ ...content, extraElements: extras.map(el => el.id === id ? { ...el, props } : el) })`
- Handler de delete: `onUpdateContent({ ...content, extraElements: extras.filter(el => el.id !== id) })`
- Handler de updateStyle: mesmo padrão, actualizando `elementStyle` do extra element
- Adicionar na lista de extras (linha 246) um `onClick` em cada item para seleccionar o elemento: `onSelectElement?.(el.id)`

### Ficheiro: `src/components/editor/EditorCanvas.tsx`

- No `onClick` do wrapper da secção (linha 209), NÃO fazer `onSetSelectedElementId(null)` quando o click vem de um extra element (o click já é propagado pelo `onSelectElement` do `SectionRenderer`)

### Ficheiro: `src/components/editor/SectionRenderer.tsx`

- Garantir que o `onSelect` do `SortableExtraElement` faz `stopPropagation` para que clicar num extra element não limpe a selecção

## Resultado

O utilizador poderá:
- Clicar num elemento extra no canvas e ver o painel de propriedades
- Clicar num elemento na lista do painel lateral para seleccioná-lo
- Editar texto, imagem, botão e qualquer propriedade do elemento
- Eliminar o elemento
- Voltar ao painel da secção template

## Ficheiros Alterados

| Ficheiro | Alteração |
|----------|-----------|
| `src/components/editor/PropertiesPanel.tsx` | Pesquisar e editar `extraElements`, click na lista para seleccionar |
| `src/components/editor/SectionRenderer.tsx` | `stopPropagation` no click de extra elements |
| `src/components/editor/EditorCanvas.tsx` | Não limpar selecção quando click vem de elemento |

