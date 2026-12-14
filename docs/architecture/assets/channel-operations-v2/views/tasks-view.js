// View 2: Distribution Tasks (Dedicated MAH Scheduled Tasks Layer)

import { CHANNEL_DEFS, ALL_MARKETS, CADENCE_CODES } from '../core/mock-data.js';
import { t, lt, cadenceLabel, marketName, channelName, channelDesc } from '../core/i18n.js';
import { openModal, closeModal, makeModalField, makeModalSelect, showToast } from '../components/modal.js';
import { createCountryTag, createToggleSwitch } from '../components/ui.js';

export function openTaskModal({ adapter, onRenderAll }, existingTask = null, presetChannel = null) {
  const proj = adapter.currentProject();
  const isEdit = Boolean(existingTask);
  if (isEdit && existingTask.enabled) {
    showToast(t('toast_stop_first'));
    return;
  }
  const createdSet = new Set(proj.tasks.map(task => task.channel));
  const availableChannels = CHANNEL_DEFS.filter(c => !createdSet.has(c.id));
  if (!isEdit && !availableChannels.length) return;

  const chosenChannel = isEdit
    ? existingTask.channel
    : (presetChannel && !createdSet.has(presetChannel) ? presetChannel : availableChannels[0].id);

  openModal(isEdit ? t('modal_task_edit', { ch: channelName(chosenChannel) }) : t('modal_task_new'), body => {
    let channelSelect = null;
    if (!isEdit) {
      const chField = makeModalSelect(
        t('modal_ch_type'),
        availableChannels.map(c => [c.id, channelName(c.id)]),
        chosenChannel
      );
      channelSelect = chField.select;
      body.append(chField.wrap);
    }

    const row2 = document.createElement('div');
    row2.className = 'modal-row-2';
    const cadenceField = makeModalSelect(
      t('modal_cadence'),
      CADENCE_CODES.map(v => [v, cadenceLabel(v)]),
      isEdit ? existingTask.cadence : 'daily'
    );
    const timeField = makeModalField(t('modal_time'), 'input', isEdit ? existingTask.runTime : '10:00');
    timeField.input.type = 'time';
    row2.append(cadenceField.wrap, timeField.wrap);

    const limitField = makeModalField(t('modal_limit'), 'input', String(isEdit ? existingTask.dailyLimit : 3));
    limitField.input.type = 'number';
    limitField.input.min = '1';
    limitField.input.max = '20';

    const mktWrap = document.createElement('div');
    mktWrap.className = 'modal-field';
    const mktLbl = document.createElement('label');
    mktLbl.textContent = t('modal_markets');
    const mktGrid = document.createElement('div');
    mktGrid.className = 'market-grid';
    const selectedMarkets = new Set(
      isEdit ? existingTask.markets : (chosenChannel === 'directories' ? ['GLOBAL'] : ['DE', 'GB'])
    );
    for (const m of ALL_MARKETS) {
      const opt = document.createElement('label');
      opt.className = 'market-option';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = selectedMarkets.has(m.code);
      cb.addEventListener('change', () => {
        if (cb.checked) selectedMarkets.add(m.code);
        else if (selectedMarkets.size > 1) selectedMarkets.delete(m.code);
        else { cb.checked = true; }
      });
      opt.append(cb, document.createTextNode(marketName(m.code)));
      mktGrid.append(opt);
    }
    mktWrap.append(mktLbl, mktGrid);

    const tip = document.createElement('p');
    tip.className = 'section-sub';
    tip.textContent = t('modal_task_tip');

    const footer = document.createElement('div');
    footer.className = isEdit ? 'modal-footer-split' : 'modal-footer';
    if (isEdit) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-danger-text';
      delBtn.textContent = t('delete_task');
      delBtn.onclick = () => {
        adapter.deleteTask(existingTask.id);
        closeModal();
        onRenderAll();
      };
      footer.append(delBtn);
    }
    const rightActs = document.createElement('div');
    rightActs.style.display = 'inline-flex';
    rightActs.style.gap = '8px';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'btn-primary';
    save.textContent = isEdit ? t('modal_task_save') : t('modal_task_create');
    save.onclick = () => {
      const payload = {
        cadence: cadenceField.select.value,
        runTime: timeField.input.value || '10:00',
        dailyLimit: Math.max(1, Math.min(20, Number(limitField.input.value) || 3)),
        markets: [...selectedMarkets]
      };
      if (isEdit) adapter.updateTask(existingTask.id, payload);
      else adapter.createTask({ channel: channelSelect.value, ...payload });
      closeModal();
      onRenderAll();
    };
    rightActs.append(cancel, save);
    footer.append(rightActs);
    body.append(row2, limitField.wrap, mktWrap, tip, footer);
  });
}

export function renderTasksView({ adapter, onRenderAll, onNavigate }) {
  const proj = adapter.currentProject();
  const prereq = document.getElementById('tasks-prereq-bar');
  if (!proj.siteSynced) {
    prereq.hidden = false;
    document.getElementById('tasks-prereq-text').textContent = t('task_prereq', { url: proj.siteUrl });
  } else {
    prereq.hidden = true;
  }

  const listEl = document.getElementById('tasks-list');
  listEl.replaceChildren();
  const createdChannels = new Set(proj.tasks.map(task => task.channel));
  document.getElementById('btn-new-task').hidden = createdChannels.size >= CHANNEL_DEFS.length;

  if (!proj.tasks.length) {
    const box = document.createElement('div');
    box.className = 'tasks-empty-box';
    const h2 = document.createElement('h2'); h2.textContent = t('task_empty_h');
    const p = document.createElement('p'); p.textContent = t('task_empty_p');
    const cta = document.createElement('button');
    cta.type = 'button'; cta.className = 'btn-primary'; cta.textContent = t('task_create_first');
    cta.addEventListener('click', () => openTaskModal({ adapter, onRenderAll }, null, 'media'));
    box.append(h2, p, cta);
    listEl.append(box);
  } else {
    for (const task of proj.tasks) {
      const card = document.createElement('article');
      card.className = 'task-card' + (task.enabled ? ' is-running' : '');

      const head = document.createElement('div');
      head.className = 'task-card-head';
      const titleRow = document.createElement('div');
      titleRow.className = 'task-card-title-row';
      const h2 = document.createElement('h2');
      h2.textContent = channelName(task.channel);
      const bindNote = document.createElement('span');
      bindNote.className = 'mah-bind-note' + (task.enabled ? ' is-on' : '');
      bindNote.textContent = task.enabled
        ? t('task_running', { cadence: cadenceLabel(task.cadence), time: task.runTime })
        : t('task_paused');
      titleRow.append(h2, bindNote);

      const controls = document.createElement('div');
      controls.className = 'task-card-controls';
      if (task.lastRun.startsWith('尚未运行')) {
        const dryRunBtn = document.createElement('button');
        dryRunBtn.type = 'button'; dryRunBtn.className = 'btn-text'; dryRunBtn.textContent = t('task_dry_run');
        dryRunBtn.addEventListener('click', () => {
          if (adapter.dryRunTask(task.id)) onRenderAll();
        });
        controls.append(dryRunBtn);
      }

      const editBtn = document.createElement('button');
      editBtn.type = 'button'; editBtn.className = 'btn-secondary'; editBtn.textContent = t('task_config');
      editBtn.addEventListener('click', () => openTaskModal({ adapter, onRenderAll }, task));

      const sw = createToggleSwitch({
        checked: task.enabled,
        ariaLabel: channelName(task.channel),
        onChange: checked => {
          const res = adapter.toggleTask(task.id, checked);
          onRenderAll();
          if (!res.ok && res.reason === 'site_unsynced') showToast(t('task_prereq', { url: proj.siteUrl }));
        }
      });

      controls.append(editBtn, sw);
      head.append(titleRow, controls);

      const metaLine = document.createElement('div');
      metaLine.className = 'task-meta-inline';
      for (const code of task.markets) {
        const tag = document.createElement('span');
        tag.className = 'country-tag';
        tag.textContent = marketName(code);
        metaLine.append(tag);
      }
      const sep1 = document.createElement('span'); sep1.className = 'task-meta-sep'; sep1.textContent = '·';
      const freq = document.createElement('span');
      freq.textContent = `${cadenceLabel(task.cadence)} ${task.runTime} (${proj.timezone})`;
      const sep2 = document.createElement('span'); sep2.className = 'task-meta-sep'; sep2.textContent = '·';
      const cap = document.createElement('span');
      cap.textContent = t('task_cap', { n: task.dailyLimit });
      metaLine.append(sep1, freq, sep2, cap);

      const mkts = document.createElement('div');
      mkts.className = 'task-markets';
      mkts.hidden = !task._expanded;
      if (task.marketProgress?.length) {
        for (const mp of task.marketProgress) {
          const row = document.createElement('div');
          row.className = 'task-market-row';
          const st = document.createElement('span'); st.className = 'task-market-state'; st.textContent = lt(mp.state);
          const ds = document.createElement('span'); ds.textContent = lt(mp.desc);
          row.append(createCountryTag(mp.country), st, ds);
          mkts.append(row);
        }
      }

      const foot = document.createElement('div');
      foot.className = 'task-card-foot';
      const lrTxt = document.createElement('span');
      lrTxt.textContent = t('task_recent', { text: lt(task.lastRun) });
      const footActs = document.createElement('div');
      footActs.className = 'task-foot-actions';
      if (task.marketProgress?.length) {
        const toggleProg = document.createElement('button');
        toggleProg.type = 'button'; toggleProg.className = 'task-progress-toggle';
        toggleProg.textContent = task._expanded ? t('task_prog_hide') : t('task_prog_show');
        toggleProg.addEventListener('click', () => {
          task._expanded = !task._expanded;
          renderTasksView({ adapter, onRenderAll, onNavigate });
        });
        footActs.append(toggleProg);
      }
      const viewOut = document.createElement('button');
      viewOut.type = 'button'; viewOut.className = 'btn-text-accent'; viewOut.textContent = t('task_view_out');
      viewOut.addEventListener('click', () => {
        adapter.setChannelFilter(task.channel);
        onNavigate('inbox');
      });
      footActs.append(viewOut);
      foot.append(lrTxt, footActs);

      card.append(head, metaLine, foot);
      if (task.marketProgress?.length) card.append(mkts);
      listEl.append(card);
    }
  }

  const remaining = CHANNEL_DEFS.filter(ch => !createdChannels.has(ch.id));
  const availSec = document.getElementById('tasks-available-section');
  const availList = document.getElementById('tasks-available-list');
  availList.replaceChildren();
  if (remaining.length) {
    availSec.hidden = false;
    for (const ch of remaining) {
      const card = document.createElement('div');
      card.className = 'available-card';
      const info = document.createElement('div');
      info.className = 'available-card-info';
      const strong = document.createElement('strong'); strong.textContent = channelName(ch.id);
      const span = document.createElement('span'); span.textContent = channelDesc(ch.id);
      info.append(strong, span);
      const addBtn = document.createElement('button');
      addBtn.type = 'button'; addBtn.className = 'btn-secondary'; addBtn.textContent = t('tasks_new');
      addBtn.addEventListener('click', () => openTaskModal({ adapter, onRenderAll }, null, ch.id));
      card.append(info, addBtn);
      availList.append(card);
    }
  } else {
    availSec.hidden = true;
  }
}

export function bindTasksEvents({ adapter, onRenderAll }) {
  document.getElementById('btn-new-task').addEventListener('click', () => openTaskModal({ adapter, onRenderAll }));
  document.getElementById('btn-tasks-sync').addEventListener('click', () => {
    adapter.syncWebsite();
    onRenderAll();
    showToast(t('toast_synced'));
  });
}
