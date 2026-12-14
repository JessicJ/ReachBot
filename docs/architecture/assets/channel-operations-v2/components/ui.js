// Shared pure UI primitives: country tag, toggle switch, clipboard copy helper.

import { t, lcountry } from '../core/i18n.js';
import { showToast } from './modal.js';

export function createCountryTag(countryRaw) {
  const tag = document.createElement('span');
  tag.className = 'country-tag';
  tag.textContent = lcountry(countryRaw);
  return tag;
}

export function createToggleSwitch({ checked, ariaLabel, onChange }) {
  const sw = document.createElement('label');
  sw.className = 'run-switch';
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.role = 'switch';
  cb.checked = Boolean(checked);
  if (ariaLabel) cb.setAttribute('aria-label', ariaLabel);
  cb.addEventListener('change', () => onChange(cb.checked));
  const track = document.createElement('span');
  track.className = 'switch-track';
  track.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('span');
  thumb.className = 'switch-thumb';
  track.append(thumb);
  sw.append(cb, track);
  return sw;
}

export function copyText(value, button) {
  const done = () => {
    const prev = button.textContent;
    button.textContent = t('copied');
    button.classList.add('is-copied');
    showToast(t('copied'));
    setTimeout(() => {
      button.textContent = prev;
      button.classList.remove('is-copied');
    }, 1600);
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(value).then(done).catch(done);
  else done();
}
