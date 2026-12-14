// Entry coordinator — wires modular core, components, and 4 views together.
// Pure UI changes stay inside `components/`, `views/`, and `styles.css`.
// Backend integration swaps ONLY `core/adapter.js`.

import { createWorkbenchAdapter } from './core/adapter.js';
import { applyLanguageToDom, t } from './core/i18n.js';
import { installCustomSelectGlobals, syncAllCustomSelects } from './components/custom-select.js';
import { installModalGlobals } from './components/modal.js';
import { renderTopbar, bindTopbarEvents, closeProjectMenu } from './views/topbar.js';
import { renderInboxView, bindInboxEvents } from './views/inbox-view.js';
import { renderTasksView, bindTasksEvents } from './views/tasks-view.js';
import { renderAssetsView, bindAssetsEvents } from './views/assets-view.js';
import { renderSettingsView, bindSettingsEvents, resetSettingsDraft } from './views/settings-view.js';

const adapter = createWorkbenchAdapter();

function onRenderAll() {
  document.title = `${adapter.currentProject().name} · ${t('page_title')}`;
  renderTopbar(ctx);
  const view = adapter.state.currentView;
  if (view === 'inbox') renderInboxView(ctx);
  if (view === 'tasks') renderTasksView(ctx);
  if (view === 'assets') renderAssetsView(ctx);
  if (view === 'settings') renderSettingsView(ctx);
  else document.getElementById('save-bar').hidden = true;
}

function onNavigate(view) {
  adapter.setView(view);
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.setAttribute('aria-selected', String(tab.dataset.view === adapter.state.currentView));
  });
  document.querySelectorAll('.view').forEach(sec => {
    sec.hidden = sec.id !== 'view-' + adapter.state.currentView;
  });
  onRenderAll();
}

function onLanguageChanged() {
  applyLanguageToDom(adapter.currentProject().name, syncAllCustomSelects);
  onRenderAll();
}

const ctx = {
  adapter,
  onRenderAll,
  onNavigate,
  onLanguageChanged,
  onResetSettingsDraft: resetSettingsDraft
};

adapter.restoreUiState();
installCustomSelectGlobals();
installModalGlobals(closeProjectMenu);

bindTopbarEvents(ctx);
bindInboxEvents(ctx);
bindTasksEvents(ctx);
bindAssetsEvents(ctx);
bindSettingsEvents(ctx);

applyLanguageToDom(adapter.currentProject().name, syncAllCustomSelects);
onNavigate(adapter.state.currentView);
