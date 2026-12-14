// Reusable Portal-Based Floating Custom Select
// Replaces native OS/Chromium wireframe dropdowns across toolbars, settings, and modals.

let activeCustomSelect = null;

export function closeCustomSelects() {
  if (!activeCustomSelect) return;
  activeCustomSelect.menu.remove();
  activeCustomSelect.trigger.setAttribute('aria-expanded', 'false');
  activeCustomSelect = null;
}

export function syncCustomSelect(selectEl) {
  if (!selectEl || !selectEl._cselectLabel) return;
  const opt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
  selectEl._cselectLabel.textContent = opt ? opt.textContent : '';
}

export function syncAllCustomSelects() {
  document.querySelectorAll('.select-wrap > select').forEach(syncCustomSelect);
}

export function enhanceSelect(selectEl) {
  if (!selectEl || selectEl._cselectEnhanced) {
    syncCustomSelect(selectEl);
    return;
  }
  const wrap = selectEl.closest('.select-wrap');
  if (!wrap) return;
  selectEl._cselectEnhanced = true;
  wrap.classList.add('is-custom');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'cselect-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  if (selectEl.getAttribute('aria-label')) {
    trigger.setAttribute('aria-label', selectEl.getAttribute('aria-label'));
  }

  const lbl = document.createElement('span');
  lbl.className = 'cselect-label';
  const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chevron.setAttribute('class', 'cselect-chevron');
  chevron.setAttribute('width', '14');
  chevron.setAttribute('height', '14');
  chevron.setAttribute('viewBox', '0 0 24 24');
  chevron.setAttribute('fill', 'none');
  chevron.setAttribute('stroke', 'currentColor');
  chevron.setAttribute('stroke-width', '2');
  chevron.setAttribute('stroke-linecap', 'round');
  chevron.setAttribute('stroke-linejoin', 'round');
  chevron.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'm6 9 6 6 6-6');
  chevron.append(p);
  trigger.append(lbl, chevron);
  wrap.append(trigger);

  selectEl._cselectLabel = lbl;
  syncCustomSelect(selectEl);

  trigger.addEventListener('click', e => {
    e.stopPropagation();
    const isSame = activeCustomSelect?.trigger === trigger;
    closeCustomSelects();
    if (isSame) return;

    const menu = document.createElement('div');
    menu.className = 'cselect-menu';
    menu.setAttribute('role', 'listbox');

    for (const opt of Array.from(selectEl.options)) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'cselect-option';
      item.setAttribute('role', 'option');
      const isSelected = opt.value === selectEl.value;
      item.setAttribute('aria-selected', String(isSelected));
      const text = document.createElement('span');
      text.textContent = opt.textContent;
      item.append(text);
      if (isSelected) {
        const chk = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        chk.setAttribute('class', 'cselect-check');
        chk.setAttribute('width', '14');
        chk.setAttribute('height', '14');
        chk.setAttribute('viewBox', '0 0 24 24');
        chk.setAttribute('fill', 'none');
        chk.setAttribute('stroke', 'currentColor');
        chk.setAttribute('stroke-width', '2.4');
        chk.setAttribute('stroke-linecap', 'round');
        chk.setAttribute('stroke-linejoin', 'round');
        const cp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        cp.setAttribute('d', 'M20 6 9 17l-5-5');
        chk.append(cp);
        item.append(chk);
      }
      item.addEventListener('click', ev => {
        ev.stopPropagation();
        if (selectEl.value !== opt.value) {
          selectEl.value = opt.value;
          syncCustomSelect(selectEl);
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          selectEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
        closeCustomSelects();
        trigger.focus();
      });
      menu.append(item);
    }

    document.body.append(menu);
    const rect = trigger.getBoundingClientRect();
    const menuWidth = Math.max(rect.width, 168);
    menu.style.minWidth = `${menuWidth}px`;
    const menuRect = menu.getBoundingClientRect();
    const left = Math.min(rect.left, window.innerWidth - menuRect.width - 12);
    const openUp = rect.bottom + 6 + menuRect.height > window.innerHeight - 12 && rect.top > menuRect.height + 12;
    menu.style.left = `${Math.max(12, left)}px`;
    menu.style.top = openUp ? `${rect.top - menuRect.height - 6}px` : `${rect.bottom + 6}px`;

    trigger.setAttribute('aria-expanded', 'true');
    activeCustomSelect = { trigger, menu, selectEl };
  });
}

export function installCustomSelectGlobals() {
  document.querySelectorAll('.select-wrap > select').forEach(enhanceSelect);
  document.addEventListener('click', e => {
    if (activeCustomSelect && !e.target.closest('.cselect-menu') && !e.target.closest('.cselect-trigger')) {
      closeCustomSelects();
    }
  });
  window.addEventListener('resize', closeCustomSelects);
  window.addEventListener('scroll', closeCustomSelects, true);
}
