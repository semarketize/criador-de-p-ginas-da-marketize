

# Drag-and-Drop de Elementos no Painel de Camadas

## Problema Actual

O painel de camadas (sidebar) permite arrastar secções para reordená-las, mas os **elementos dentro de cada secção** (títulos, botões, imagens) não podem ser reordenados por drag-and-drop — apenas têm controlo de z-index.

## Solução

Adicionar `SortableContext` e `useSortable` aos elementos filhos de cada secção no painel de camadas, permitindo arrastá-los para mudar a ordem.

## Alterações

### `src/components/editor/EditorSidebar.tsx`

1. **Tornar `ElementLayerItem` sortable** — Adicionar `useSortable` ao componente, com grip handle e transform/transition
2. **Envolver a lista de elementos num `SortableContext`** dentro do `SortableItem` expandido
3. **Adicionar `DndContext` aninhado** (separado do DndContext das secções) para gerir o drag dos elementos sem conflito
4. **Handler `onDragEnd` para elementos** — Chamar `onReorderElements(sectionId, arrayMove(elements, oldIndex, newIndex))` que actualiza o array `elements` (blank) ou `extraElements` (template)
5. **Nova prop `onReorderElements`** no componente

### `src/pages/Editor.tsx`

1. **Criar `handleReorderElements`** — Recebe `sectionId` e novo array de elementos, actualiza via `handleUpdateSection` mapeando para `content.elements` ou `content.extraElements` conforme o tipo de secção

## Detalhes Técnicos

- Usar `DndContext` separado (com id único via `useId()`) para evitar conflitos entre o drag de secções e o drag de elementos
- Reutilizar os mesmos sensors (`PointerSensor` com distance 5)
- O grip handle será o ícone do tipo de elemento (já existente), ou um `GripVertical` adicional

## Ficheiros

| Ficheiro | Alteração |
|----------|-----------|
| `src/components/editor/EditorSidebar.tsx` | Elementos sortable com DndContext aninhado |
| `src/pages/Editor.tsx` | Handler `handleReorderElements` + passar prop |

