

## Plan: Fix Element Editing & Move Add-Element Toolbar to Right Panel

### Problem Analysis

Two issues to address:

1. **Element editing broken in blank sections**: The `@dnd-kit` PointerSensor intercepts pointer events on the entire sortable item, preventing focus on `contentEditable` elements and click interactions on buttons/elements. The sensor needs to be configured to exclude interactive elements.

2. **Add-element toolbar placement**: Currently the "Adicionar elemento" button is at the bottom of the canvas inside the blank section. The user wants it in the right properties panel for better UX.

### Changes

#### 1. Fix element interaction in `BlankSection.tsx`

- Configure `PointerSensor` with an `activationConstraint` filter that excludes `contentEditable` elements, inputs, and buttons from triggering drag
- Use a custom `shouldHandleEvent` approach: pass a CSS selector filter so the sensor only activates from the drag handle (`.drag-handle` class), not from interactive content
- Add `data-no-dnd="true"` attribute to interactive wrappers and filter in sensor setup

#### 2. Move add-element toolbar to `PropertiesPanel.tsx`

- When a blank section is selected and no element is selected, show the element types grid (heading, text, image, button, divider, spacer, icon, video) in the Content tab of PropertiesPanel instead of just the "click to edit" message
- Add an `onAddElement` callback prop to PropertiesPanel, passed from Editor.tsx
- Remove or simplify the "Adicionar elemento" popover from the canvas (keep a minimal "+" button for quick access but move the primary UI to the panel)

#### 3. Wire up in `Editor.tsx`

- Pass an `onAddElement` handler to PropertiesPanel that creates a default element and appends it to the blank section's content
- The handler will also auto-select the new element so its properties appear immediately

### Files Modified

| File | Change |
|------|--------|
| `src/components/editor/sections/BlankSection.tsx` | Fix PointerSensor to exclude interactive elements; simplify canvas add button |
| `src/components/editor/PropertiesPanel.tsx` | Add element types grid for blank sections; accept `onAddElement` prop |
| `src/pages/Editor.tsx` | Pass `onAddElement` to PropertiesPanel |

