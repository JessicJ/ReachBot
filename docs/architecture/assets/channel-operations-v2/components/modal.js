// Reusable Modal Dialog, Toast Notification, and Modal Form Field Helpers

import { closeCustomSelects, enhanceSelect } from './custom-select.js';

let toastTimer = null;

export function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
}

export function openModal(title, builder) {
  document.getElementById('modal-title').textContent = title;
  const body = document.getElementById('modal-body');
  body.replaceChildren();
  builder(body);
  document.getElementById('modal-backdrop').hidden = false;
}

export function closeModal() {
  closeCustomSelects();
  document.getElementById('modal-backdrop').hidden = true;
}

export function makeModalField(labelText, tag, value) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-field';
  const label = document.createElement('label');
  label.textContent = labelText;
  const input = document.createElement(tag);
  if (tag === 'input') input.type = 'text';
  input.value = value;
  wrap.append(label, input);
  return { wrap, input };
}

export function makeModalSelect(labelText, options, selected) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-field';
  const label = document.createElement('label');
  label.textContent = labelText;
  const sw = document.createElement('span');
  sw.className = 'select-wrap';
  const select = document.createElement('select');
  for (const [val, txt] of options) {
    const o = document.createElement('option');
    o.value = val;
    o.textContent = txt;
    if (val === selected) o.selected = true;
    select.append(o);
  }
  sw.append(select);
  wrap.append(label, sw);
  enhanceSelect(select);
  return { wrap, select };
}

export function installModalGlobals(onEscapeExtra) {
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', e => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeCustomSelects();
      closeModal();
      if (onEscapeExtra) onEscapeExtra();
    }
  });
}
