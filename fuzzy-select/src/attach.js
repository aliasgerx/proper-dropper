// src/attach.js
import { createIndex, search } from './score.js';

// input: the <input> element
// list:  the <ul> element (must have an id)
// items: [{ value, label, aliases? }, ...]
// options: any search options (minScore, minSuffix, maxResults)
//          plus onSelect(item) callback
export function attach(input, list, items, options = {}) {
  const { onSelect, ...searchOptions } = options;
  const index = createIndex(items);

  let results = [];
  let active = -1;
  let composing = false;

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('aria-expanded', 'false');
  list.setAttribute('role', 'listbox');

  const render = () => {
    list.replaceChildren(...results.map((item, i) => {
      const li = document.createElement('li');
      li.id = `${list.id}-opt-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === active));
      li.className = i === active ? 'active' : '';
      li.textContent = item.label;
      // mousedown + preventDefault keeps focus in the input
      li.addEventListener('mousedown', (e) => { e.preventDefault(); choose(i); });
      return li;
    }));
    list.hidden = results.length === 0;
    input.setAttribute('aria-expanded', String(results.length > 0));
    input.setAttribute('aria-activedescendant',
      active >= 0 ? `${list.id}-opt-${active}` : '');
  };

  const update = () => {
    results = search(input.value, index, searchOptions);
    active = results.length ? 0 : -1;
    render();
  };

  const choose = (i) => {
    const item = results[i];
    if (!item) return;
    input.value = item.label;
    input.dataset.value = item.value;
    results = [];
    active = -1;
    render();
    input.dispatchEvent(new Event('change', { bubbles: true }));
    if (onSelect) onSelect(item);
  };

  input.addEventListener('focus', () => input.select());
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; update(); });
  input.addEventListener('input', () => { if (!composing) update(); });

  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' && results.length) {
      active = (active + 1) % results.length; render(); e.preventDefault();
    } else if (e.key === 'ArrowUp' && results.length) {
      active = (active - 1 + results.length) % results.length; render(); e.preventDefault();
    } else if (e.key === 'Enter' && results.length) {
      e.preventDefault(); choose(active);
    } else if (e.key === 'Tab' && results.length) {
      choose(active);
    } else if (e.key === 'Escape') {
      results = []; active = -1; render();
    }
  });

  input.addEventListener('blur', () => { results = []; active = -1; render(); });
}