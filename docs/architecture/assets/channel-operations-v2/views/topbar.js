// Topbar: project switcher popover, 4-tab nav badge sync, and New Project modal.

import { t } from '../core/i18n.js';
import { openModal, closeModal, makeModalField, showToast } from '../components/modal.js';

export function closeProjectMenu() {
  document.getElementById('project-menu').hidden = true;
  document.getElementById('project-trigger').setAttribute('aria-expanded', 'false');
}

export function openNewProjectModal({ adapter, onNavigate, onResetSettingsDraft }) {
  openModal(t('modal_new_proj'), body => {
    const nameField = makeModalField(t('lbl_proj_name'), 'input', '');
    const domainField = makeModalField(t('modal_proj_domain'), 'input', '');
    const urlField = makeModalField(t('lbl_site'), 'input', '');
    urlField.input.placeholder = 'https://example.com/';

    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const create = document.createElement('button');
    create.type = 'button'; create.className = 'btn-primary'; create.textContent = t('create_project');
    create.onclick = () => {
      const name = nameField.input.value.trim();
      if (!name) return;
      adapter.createProject({
        name,
        domain: domainField.input.value.trim(),
        siteUrl: urlField.input.value.trim()
      });
      onResetSettingsDraft();
      closeModal();
      onNavigate('assets');
    };
    footer.append(cancel, create);
    body.append(nameField.wrap, domainField.wrap, urlField.wrap, footer);
  });
}

export function renderTopbar({ adapter, onRenderAll, onNavigate, onResetSettingsDraft }) {
  const proj = adapter.currentProject();
  document.getElementById('project-avatar').textContent = proj.avatar;
  document.getElementById('project-name').textContent = proj.name;

  const attentionCount = proj.messages.filter(m =>
    m.category === 'replies' || m.category === 'needs_assets'
  ).length;
  const inboxCountEl = document.getElementById('nav-inbox-count');
  inboxCountEl.textContent = attentionCount;
  inboxCountEl.hidden = attentionCount === 0;

  const menu = document.getElementById('project-menu');
  menu.replaceChildren();
  for (const item of adapter.listProjects()) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'popover-item';
    btn.setAttribute('role', 'menuitem');

    const main = document.createElement('div');
    main.className = 'popover-item-main';
    const av = document.createElement('span');
    av.className = 'project-avatar';
    av.textContent = item.avatar;
    const txt = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = item.name;
    const sub = document.createElement('span');
    sub.className = 'popover-item-sub';
    const onCount = adapter.activeTasks(item).length;
    sub.textContent = t('menu_sub', {
      on: onCount,
      replies: item.messages.filter(m => m.category === 'replies').length
    });
    txt.append(title, sub);
    main.append(av, txt);
    btn.append(main);

    if (item.id === adapter.state.currentProjectId) {
      const check = document.createElement('span');
      check.textContent = '✓';
      check.style.color = 'var(--accent)';
      check.style.fontWeight = '700';
      btn.append(check);
    }

    btn.addEventListener('click', () => {
      adapter.selectProject(item.id);
      onResetSettingsDraft();
      closeProjectMenu();
      onRenderAll();
      showToast(item.name);
    });
    menu.append(btn);
  }

  const hr = document.createElement('div');
  hr.className = 'popover-divider';
  menu.append(hr);
  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'popover-item popover-add';
  addBtn.textContent = t('menu_new_project');
  addBtn.addEventListener('click', () => {
    closeProjectMenu();
    openNewProjectModal({ adapter, onNavigate, onResetSettingsDraft });
  });
  menu.append(addBtn);
}

export function bindTopbarEvents({ onNavigate }) {
  document.getElementById('project-trigger').addEventListener('click', () => {
    const menu = document.getElementById('project-menu');
    const opening = menu.hidden;
    menu.hidden = !opening;
    document.getElementById('project-trigger').setAttribute('aria-expanded', String(opening));
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.project-switcher-wrap')) closeProjectMenu();
  });
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => onNavigate(tab.dataset.view));
  });
}
