// View 4: Settings (Cross-Channel Project Preferences + Interface Language)

import { t, lt, getLang } from '../core/i18n.js';
import { syncCustomSelect } from '../components/custom-select.js';
import { showToast } from '../components/modal.js';

let prefsDraft = null;

export function resetSettingsDraft() {
  prefsDraft = null;
}

function initPrefsDraft(adapter) {
  const p = adapter.currentProject();
  prefsDraft = {
    name: p.name,
    domain: p.domain || '',
    siteUrl: p.siteUrl,
    signature: p.signature,
    timezone: p.timezone
  };
}

function getPrefsDiff(adapter) {
  const p = adapter.currentProject();
  const changes = [];
  if (prefsDraft.name !== p.name) changes.push(t('diff_name'));
  if (prefsDraft.domain !== (p.domain || '') && prefsDraft.domain !== lt(p.domain || '')) changes.push(t('diff_domain'));
  if (prefsDraft.siteUrl !== p.siteUrl) changes.push(t('diff_site'));
  if (prefsDraft.signature !== p.signature) changes.push(t('diff_sig'));
  if (prefsDraft.timezone !== p.timezone) changes.push(t('diff_tz'));
  return changes;
}

function updateSaveBar(adapter) {
  const bar = document.getElementById('save-bar');
  const changes = getPrefsDiff(adapter);
  if (!changes.length || adapter.state.currentView !== 'settings') {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  document.getElementById('save-bar-text').textContent =
    t('save_pending_prefix') + changes.slice(0, 2).join(' · ') +
    (changes.length > 2 ? t('save_more', { n: changes.length }) : '');
}

export function renderSettingsView({ adapter }) {
  if (!prefsDraft) initPrefsDraft(adapter);
  document.getElementById('pref-project-name').value = prefsDraft.name;
  document.getElementById('pref-domain').value = lt(prefsDraft.domain);
  document.getElementById('pref-site-url').value = prefsDraft.siteUrl;
  document.getElementById('pref-signature').value = prefsDraft.signature;

  const langEl = document.getElementById('pref-language');
  langEl.value = getLang();
  syncCustomSelect(langEl);

  const tzEl = document.getElementById('pref-timezone');
  tzEl.value = prefsDraft.timezone;
  syncCustomSelect(tzEl);

  updateSaveBar(adapter);
}

export function bindSettingsEvents({ adapter, onRenderAll, onLanguageChanged }) {
  document.getElementById('pref-language').addEventListener('change', e => {
    adapter.setLanguage(e.target.value);
    onLanguageChanged();
    showToast(t('toast_lang'));
  });

  document.getElementById('prefs-form').addEventListener('input', e => {
    if (e.target.id === 'pref-language') return;
    if (!prefsDraft) initPrefsDraft(adapter);
    const { name, value } = e.target;
    if (name in prefsDraft) prefsDraft[name] = value;
    updateSaveBar(adapter);
  });

  document.getElementById('btn-discard-prefs').addEventListener('click', () => {
    prefsDraft = null;
    renderSettingsView({ adapter });
    showToast(t('toast_discarded'));
  });

  document.getElementById('btn-save-prefs').addEventListener('click', () => {
    if (!prefsDraft) return;
    adapter.saveProjectSettings(prefsDraft);
    prefsDraft = null;
    onRenderAll();
    showToast(t('toast_saved'));
  });

  document.getElementById('btn-connect-mail').addEventListener('click', () => {
    showToast(t('toast_mail_oauth'));
  });
}
