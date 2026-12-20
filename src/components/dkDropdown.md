# DK dropdown

The shared Teacher Space dropdown is used by Calendar, Tasks & Planner and the Quiz editor. Reuse it for new menus instead of defining new styles. `src/main.js` loads `src/styles/dkDropdown.css` once.

~~~js
import { renderDkDropdown, bindDkDropdowns, closeDkDropdownsOutside } from './dkDropdown.js';

panel.innerHTML = renderDkDropdown({
  id: 'filter-priority',
  value: 'normal',
  options: [{ value: 'normal', label: 'Normal' }, { value: 'high', label: 'High' }],
  accessibleLabel: 'Priority',
  small: true,
  openOnHover: true,
  showAllOptions: true
});

bindDkDropdowns(panel, (id, value) => {
  if (id !== 'filter-priority') return false;
  // Update the feature. Return false to reject a choice.
});

const closeOutside = (event) => closeDkDropdownsOutside(panel, event);
document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
// Remove both listeners when the panel unmounts.
~~~

- Use a unique `id`. Choose with `value` or display an action label with `placeholder`. Use `name` for a hidden form value.
- `accessibleLabel` enables keyboard controls. Arrow keys and Home/End navigate; Enter/Space selects; Escape closes.
- `openOnHover` keeps the visible menu, arrow and expanded state in sync on mouse hover. Click and touch remain usable. Hover never selects or saves.
- `showAllOptions` shows a short list with no nested scrollbar. `inlineMenu` keeps the menu inside containers that clip popovers.
- Existing controls keep their appearance and interaction unless they opt into these settings.
