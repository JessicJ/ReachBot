// View 1: Inbox & Action Items (Pure Result Layer)
// Renders replies, manual web-form copy-paste kits, missing-asset checklists, submitted logs, and system receipts.

import { t, lt, ltime, channelName } from '../core/i18n.js';
import { syncCustomSelect } from '../components/custom-select.js';
import { openModal, closeModal, makeModalField, showToast } from '../components/modal.js';
import { createCountryTag, copyText } from '../components/ui.js';
import { openUploadAssetModal } from './assets-view.js';

function getStatusLabel(msg) {
  if (msg.category === 'needs_assets') {
    if (msg.actionType === 'manual_form') return t('manual_form_status');
    const missing = (msg.requirements || []).filter(r => !r.done).length;
    return missing ? t('missing_items', { n: missing }) : t('missing_ready');
  }
  return lt(msg.status);
}

function openMarkSubmittedModal({ adapter, onRenderAll }, msg) {
  openModal(t('modal_mark_title', { media: msg.media }), body => {
    const urlField = makeModalField(t('modal_mark_url'), 'input', '');
    urlField.input.placeholder = 'https://...';
    const noteField = makeModalField(t('modal_mark_note'), 'input', '');
    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const confirm = document.createElement('button');
    confirm.type = 'button'; confirm.className = 'btn-primary'; confirm.textContent = t('modal_mark_confirm');
    confirm.onclick = () => {
      adapter.markManualSubmitted(msg.id, {
        receiptUrl: urlField.input.value.trim(),
        note: noteField.input.value.trim()
      });
      closeModal();
      onRenderAll();
    };
    footer.append(cancel, confirm);
    body.append(urlField.wrap, noteField.wrap, footer);
  });
}

function openAssetPickerModal({ adapter, onRenderAll }, msg, req) {
  const proj = adapter.currentProject();
  openModal(t('modal_pick_title', { title: lt(req.title) }), body => {
    const list = document.createElement('div');
    list.className = 'picker-list';
    const selected = new Set();
    for (const asset of proj.assets) {
      const label = document.createElement('label');
      label.className = 'picker-option';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.addEventListener('change', () => {
        if (cb.checked) selected.add(asset.title);
        else selected.delete(asset.title);
      });
      const thumb = document.createElement('div');
      thumb.className = 'picker-thumb';
      if (asset.imageDataUrl) {
        const img = document.createElement('img'); img.src = asset.imageDataUrl; img.alt = asset.title; thumb.append(img);
      } else {
        thumb.innerHTML = asset.art;
      }
      const txt = document.createElement('div');
      txt.className = 'picker-text';
      const st = document.createElement('strong'); st.textContent = lt(asset.title);
      const sp = document.createElement('span'); sp.textContent = lt(asset.specs) + ' · ' + lt(asset.purpose);
      txt.append(st, sp);
      label.append(cb, thumb, txt);
      list.append(label);
    }
    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const confirm = document.createElement('button');
    confirm.type = 'button'; confirm.className = 'btn-primary'; confirm.textContent = t('modal_pick_confirm');
    confirm.onclick = () => {
      if (!selected.size) return;
      req.done = true;
      req.matchedValue = [...selected].join(', ');
      closeModal();
      onRenderAll();
    };
    footer.append(cancel, confirm);
    body.append(list, footer);
  });
}

function openNoteFillModal({ onRenderAll }, req) {
  openModal(lt(req.title), body => {
    const desc = document.createElement('p');
    desc.className = 'section-sub';
    desc.textContent = lt(req.desc);
    const field = makeModalField(t('modal_note_field'), 'textarea', req.matchedValue || '');
    field.input.rows = 4;
    field.input.placeholder = req.placeholder || '';
    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'btn-primary'; save.textContent = t('modal_note_save');
    save.onclick = () => {
      const val = field.input.value.trim();
      if (!val) return;
      req.done = true;
      req.matchedValue = val;
      closeModal();
      onRenderAll();
    };
    footer.append(cancel, save);
    body.append(desc, field.wrap, footer);
  });
}

function renderManualFormDetail(pane, msg, ctx) {
  const head = document.createElement('div');
  head.className = 'detail-head';
  const left = document.createElement('div');
  const title = document.createElement('h1'); title.textContent = msg.media;
  const meta = document.createElement('div'); meta.className = 'detail-meta';
  const metaText = document.createElement('span');
  metaText.textContent = `${t('manual_meta')} · ${msg.email}`;
  meta.append(createCountryTag(msg.country), metaText);
  left.append(title, meta);

  const actions = document.createElement('div');
  actions.className = 'detail-head-actions';
  const doneBtn = document.createElement('button');
  doneBtn.type = 'button'; doneBtn.className = 'btn-secondary'; doneBtn.textContent = t('mark_submitted');
  doneBtn.addEventListener('click', () => openMarkSubmittedModal(ctx, msg));

  const openBtn = document.createElement('button');
  openBtn.type = 'button'; openBtn.className = 'btn-primary'; openBtn.textContent = t('open_submit_page');
  openBtn.addEventListener('click', () => showToast(msg.submitUrl));

  actions.append(doneBtn, openBtn);
  head.append(left, actions);
  pane.append(head);

  const summaryBox = document.createElement('div');
  summaryBox.className = 'detail-summary-box';
  const sumTitle = document.createElement('div'); sumTitle.className = 'detail-summary-title'; sumTitle.textContent = t('why_manual');
  const sumText = document.createElement('p'); sumText.className = 'detail-summary-text'; sumText.textContent = lt(msg.summary);
  summaryBox.append(sumTitle, sumText);
  pane.append(summaryBox);

  const fieldsSec = document.createElement('div');
  fieldsSec.className = 'req-section';
  const fHead = document.createElement('div'); fHead.className = 'req-section-head';
  const fH2 = document.createElement('h2'); fH2.textContent = t('form_kit');
  const fNote = document.createElement('span'); fNote.className = 'req-progress'; fNote.textContent = t('form_kit_sub');
  fHead.append(fH2, fNote);

  const kitList = document.createElement('div');
  kitList.className = 'kit-list';
  for (const field of msg.formFields || []) {
    const row = document.createElement('div'); row.className = 'kit-row';
    const body = document.createElement('div'); body.className = 'kit-body';
    const lbl = document.createElement('div'); lbl.className = 'kit-label'; lbl.textContent = lt(field.label);
    const val = document.createElement('div'); val.className = 'kit-value'; val.textContent = field.value;
    body.append(lbl, val);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button'; copyBtn.className = 'btn-copy'; copyBtn.textContent = t('copy');
    copyBtn.addEventListener('click', () => copyText(field.value, copyBtn));
    row.append(body, copyBtn);
    kitList.append(row);
  }
  fieldsSec.append(fHead, kitList);
  pane.append(fieldsSec);

  const attSec = document.createElement('div');
  attSec.className = 'req-section';
  const aHead = document.createElement('div'); aHead.className = 'req-section-head';
  const aH2 = document.createElement('h2'); aH2.textContent = t('matched_assets');
  const aNote = document.createElement('span'); aNote.className = 'req-progress'; aNote.textContent = t('matched_assets_sub');
  aHead.append(aH2, aNote);

  const attList = document.createElement('div');
  attList.className = 'req-list';
  for (const att of msg.attachments || []) {
    const row = document.createElement('div'); row.className = 'req-row';
    const main = document.createElement('div'); main.className = 'req-main';
    const icon = document.createElement('span'); icon.className = 'req-icon is-done'; icon.textContent = '✓';
    const txt = document.createElement('div');
    const rt = document.createElement('div'); rt.className = 'req-title'; rt.textContent = lt(att.title);
    const rd = document.createElement('div'); rd.className = 'req-desc'; rd.textContent = lt(att.specs);
    txt.append(rt, rd);
    main.append(icon, txt);

    const acts = document.createElement('div'); acts.className = 'req-actions';
    const expBtn = document.createElement('button');
    expBtn.type = 'button'; expBtn.className = 'btn-secondary'; expBtn.textContent = t('open_assets');
    expBtn.addEventListener('click', () => ctx.onNavigate('assets'));
    acts.append(expBtn);
    row.append(main, acts);
    attList.append(row);
  }
  attSec.append(aHead, attList);
  pane.append(attSec);

  const foot = document.createElement('div');
  foot.className = 'detail-footer-actions';
  const note = document.createElement('span'); note.className = 'section-sub'; note.textContent = t('manual_foot_note');
  const skip = document.createElement('button');
  skip.type = 'button'; skip.className = 'btn-text'; skip.textContent = t('btn_skip');
  skip.addEventListener('click', () => {
    ctx.adapter.skipMessage(msg.id);
    ctx.onRenderAll();
  });
  foot.append(note, skip);
  pane.append(foot);
}

function renderNeedsAssetsDetail(pane, msg, ctx) {
  const reqs = msg.requirements || [];
  const doneCount = reqs.filter(r => r.done).length;
  const allReady = doneCount === reqs.length;

  const head = document.createElement('div');
  head.className = 'detail-head';
  const left = document.createElement('div');
  const title = document.createElement('h1'); title.textContent = msg.media;
  const meta = document.createElement('div'); meta.className = 'detail-meta';
  const metaText = document.createElement('span');
  metaText.textContent = `${msg.email} · ${allReady ? t('all_ready_meta') : t('need_items_meta', { n: reqs.length - doneCount })}`;
  meta.append(createCountryTag(msg.country), metaText);
  left.append(title, meta);

  const cta = document.createElement('button');
  cta.type = 'button'; cta.className = 'btn-primary'; cta.disabled = !allReady;
  cta.textContent = allReady ? t('btn_ready_send') : t('btn_need_more', { n: reqs.length - doneCount });
  cta.addEventListener('click', () => {
    ctx.adapter.markAssetsReady(msg.id);
    ctx.onRenderAll();
  });
  head.append(left, cta);
  pane.append(head);

  const summaryBox = document.createElement('div');
  summaryBox.className = 'detail-summary-box';
  const sumTitle = document.createElement('div'); sumTitle.className = 'detail-summary-title'; sumTitle.textContent = t('why_worth');
  const sumText = document.createElement('p'); sumText.className = 'detail-summary-text'; sumText.textContent = lt(msg.summary);
  summaryBox.append(sumTitle, sumText);
  pane.append(summaryBox);

  const reqSec = document.createElement('div');
  reqSec.className = 'req-section';
  const reqHead = document.createElement('div'); reqHead.className = 'req-section-head';
  const reqH2 = document.createElement('h2'); reqH2.textContent = t('req_list');
  const reqProg = document.createElement('span'); reqProg.className = 'req-progress';
  reqProg.textContent = t('req_ready_prog', { done: doneCount, total: reqs.length });
  reqHead.append(reqH2, reqProg);

  const list = document.createElement('div');
  list.className = 'req-list';
  for (const r of reqs) {
    const row = document.createElement('div');
    row.className = 'req-row' + (r.done ? '' : ' is-missing');

    const main = document.createElement('div'); main.className = 'req-main';
    const icon = document.createElement('span');
    icon.className = 'req-icon ' + (r.done ? 'is-done' : 'is-missing');
    icon.textContent = r.done ? '✓' : '!';
    const txt = document.createElement('div');
    const rt = document.createElement('div'); rt.className = 'req-title'; rt.textContent = lt(r.title);
    const rd = document.createElement('div'); rd.className = 'req-desc';
    rd.textContent = r.done && r.matchedValue ? lt(r.matchedValue) : lt(r.desc);
    txt.append(rt, rd);
    main.append(icon, txt);

    const acts = document.createElement('div'); acts.className = 'req-actions';
    if (r.kind === 'asset') {
      const proj = ctx.adapter.currentProject();
      const canPick = Boolean(r.hasLibraryCandidates) && proj.assets.length > 0;
      if (canPick) {
        const pickBtn = document.createElement('button');
        pickBtn.type = 'button'; pickBtn.className = 'btn-text-accent';
        pickBtn.textContent = r.done ? t('btn_repick') : t('btn_pick_lib');
        pickBtn.addEventListener('click', () => openAssetPickerModal(ctx, msg, r));
        acts.append(pickBtn);
      }
      const upBtn = document.createElement('button');
      upBtn.type = 'button'; upBtn.className = r.done ? 'btn-text-accent' : 'btn-secondary';
      upBtn.textContent = r.done ? t('btn_replace_img') : (canPick ? t('btn_upload_new') : t('btn_upload_direct'));
      upBtn.addEventListener('click', () => openUploadAssetModal(ctx, r.preset || r.title, assetTitle => {
        r.done = true;
        r.matchedValue = assetTitle;
        ctx.onRenderAll();
      }));
      acts.append(upBtn);
    } else if (r.kind === 'note') {
      const fillBtn = document.createElement('button');
      fillBtn.type = 'button'; fillBtn.className = r.done ? 'btn-text-accent' : 'btn-secondary';
      fillBtn.textContent = r.done ? t('btn_edit') : t('btn_fill_note');
      fillBtn.addEventListener('click', () => openNoteFillModal(ctx, r));
      acts.append(fillBtn);
    }

    row.append(main, acts);
    list.append(row);
  }
  reqSec.append(reqHead, list);
  pane.append(reqSec);

  const pitch = document.createElement('details');
  pitch.className = 'detail-pitch-toggle';
  const sum = document.createElement('summary'); sum.textContent = t('preview_draft');
  const p = document.createElement('p'); p.style.whiteSpace = 'pre-line'; p.textContent = msg.pitch;
  pitch.append(sum, p);
  pane.append(pitch);

  const foot = document.createElement('div');
  foot.className = 'detail-footer-actions';
  const note = document.createElement('span'); note.className = 'section-sub'; note.textContent = t('assets_reuse_note');
  const skip = document.createElement('button');
  skip.type = 'button'; skip.className = 'btn-text'; skip.textContent = t('btn_skip_media');
  skip.addEventListener('click', () => {
    ctx.adapter.skipMessage(msg.id);
    ctx.onRenderAll();
  });
  foot.append(note, skip);
  pane.append(foot);
}

function renderInboxDetail(msg, ctx) {
  const pane = document.getElementById('message-detail');
  pane.replaceChildren();
  if (!msg) {
    const p = document.createElement('p');
    p.style.color = 'var(--text-muted)';
    p.textContent = t('empty_select');
    pane.append(p);
    return;
  }

  if (msg.category === 'needs_assets') {
    if (msg.actionType === 'manual_form') renderManualFormDetail(pane, msg, ctx);
    else renderNeedsAssetsDetail(pane, msg, ctx);
    return;
  }

  const head = document.createElement('div');
  head.className = 'detail-head';
  const left = document.createElement('div');
  const title = document.createElement('h1'); title.textContent = msg.media;
  const meta = document.createElement('div'); meta.className = 'detail-meta';
  const metaText = document.createElement('span');
  metaText.textContent = `${lt(msg.status)} · ${ltime(msg.time)} · ${msg.email}`;
  meta.append(createCountryTag(msg.country), metaText);
  left.append(title, meta);

  const cta = document.createElement('button');
  cta.type = 'button'; cta.className = 'btn-primary';
  cta.textContent = msg.category === 'replies' ? t('open_mailbox') : t('view_mail_log');
  cta.addEventListener('click', () => showToast(t('toast_mail_oauth')));
  head.append(left, cta);
  pane.append(head);

  if (msg.assetMatch) {
    const hint = document.createElement('div'); hint.className = 'detail-asset-hint';
    const span = document.createElement('span'); span.textContent = lt(msg.assetMatch);
    const go = document.createElement('button');
    go.type = 'button'; go.className = 'btn-text-accent'; go.textContent = t('view_assets');
    go.addEventListener('click', () => ctx.onNavigate('assets'));
    hint.append(span, go);
    pane.append(hint);
  }

  const orig = document.createElement('div'); orig.className = 'detail-original';
  const origH = document.createElement('h2'); origH.textContent = msg.category === 'replies' ? t('orig_email') : t('detail_record');
  const quote = document.createElement('div'); quote.className = 'email-quote';
  quote.textContent = lt(msg.original);
  orig.append(origH, quote);
  pane.append(orig);

  const pitch = document.createElement('details'); pitch.className = 'detail-pitch-toggle';
  const sum = document.createElement('summary'); sum.textContent = t('toggle_pitch');
  const p = document.createElement('p'); p.textContent = lt(msg.pitch);
  pitch.append(sum, p);
  pane.append(pitch);
}

export function renderInboxView(ctx) {
  const { adapter, onNavigate } = ctx;
  const proj = adapter.currentProject();
  const toolbarEl = document.getElementById('inbox-toolbar');
  const splitEl = document.getElementById('inbox-split');
  const emptyEl = document.getElementById('inbox-empty');
  const filterSelect = document.getElementById('inbox-channel-filter');

  if (!proj.messages.length) {
    toolbarEl.hidden = true;
    splitEl.hidden = true;
    emptyEl.hidden = false;
    emptyEl.replaceChildren();
    const card = document.createElement('div'); card.className = 'empty-stage-card';
    const h2 = document.createElement('h2'); h2.textContent = t('empty_stage_h');
    const p = document.createElement('p');
    p.textContent = !proj.siteSynced ? t('empty_stage_nosync') : !proj.tasks.length ? t('empty_stage_notask') : t('empty_stage_idle');
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn-primary';
    btn.textContent = !proj.siteSynced ? t('empty_btn_sync') : t('empty_btn_tasks');
    btn.addEventListener('click', () => onNavigate(!proj.siteSynced ? 'assets' : 'tasks'));
    card.append(h2, p, btn);
    emptyEl.append(card);
    return;
  }

  toolbarEl.hidden = false;
  splitEl.hidden = false;
  emptyEl.hidden = true;
  filterSelect.value = adapter.state.channelFilter;
  syncCustomSelect(filterSelect);

  const scoped = adapter.state.channelFilter === 'all'
    ? proj.messages
    : proj.messages.filter(m => m.channel === adapter.state.channelFilter);

  document.getElementById('count-replies').textContent = scoped.filter(m => m.category === 'replies').length;
  document.getElementById('count-needs-assets').textContent = scoped.filter(m => m.category === 'needs_assets').length;
  document.getElementById('count-sent').textContent = scoped.filter(m => m.category === 'sent').length;
  document.getElementById('count-system').textContent = scoped.filter(m => m.category === 'system').length;

  document.querySelectorAll('.inbox-toolbar .filter-tab').forEach(btn => {
    btn.setAttribute('aria-selected', String(btn.dataset.filter === adapter.state.inboxFilter));
  });

  const filtered = scoped.filter(m => m.category === adapter.state.inboxFilter);
  if (!filtered.some(m => m.id === adapter.state.selectedMessageId)) {
    adapter.state.selectedMessageId = filtered[0]?.id ?? null;
  }

  const listEl = document.getElementById('message-list');
  listEl.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement('p');
    empty.style.padding = '28px 20px';
    empty.style.color = 'var(--text-muted)';
    empty.textContent = adapter.state.inboxFilter === 'needs_assets' ? t('empty_pending') : t('empty_category');
    listEl.append(empty);
  } else {
    for (const msg of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'msg-row';
      if (msg.id === adapter.state.selectedMessageId) btn.setAttribute('aria-current', 'true');

      const top = document.createElement('div'); top.className = 'msg-row-top';
      const sender = document.createElement('span'); sender.className = 'msg-sender';
      if (msg.category === 'needs_assets') {
        const dot = document.createElement('span'); dot.className = 'needs-dot'; sender.append(dot);
      } else if (msg.unread) {
        const dot = document.createElement('span'); dot.className = 'unread-dot'; sender.append(dot);
      }
      sender.append(document.createTextNode(msg.media));
      const time = document.createElement('span'); time.className = 'msg-time'; time.textContent = ltime(msg.time);
      top.append(sender, time);

      const meta = document.createElement('div'); meta.className = 'msg-meta-line';
      const statusText = document.createElement('span'); statusText.textContent = getStatusLabel(msg);
      meta.append(createCountryTag(msg.country), statusText);
      if (adapter.state.channelFilter === 'all') {
        const chNote = document.createElement('span');
        chNote.className = 'msg-channel-note';
        chNote.textContent = '· ' + channelName(msg.channel);
        meta.append(chNote);
      }

      const prev = document.createElement('p'); prev.className = 'msg-preview'; prev.textContent = lt(msg.summary);
      btn.append(top, meta, prev);
      btn.addEventListener('click', () => {
        adapter.selectMessage(msg.id);
        renderInboxView(ctx);
      });
      listEl.append(btn);
    }
  }

  renderInboxDetail(filtered.find(m => m.id === adapter.state.selectedMessageId) || null, ctx);
}

export function bindInboxEvents(ctx) {
  document.querySelectorAll('.inbox-toolbar .filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      ctx.adapter.setInboxFilter(btn.dataset.filter);
      renderInboxView(ctx);
    });
  });
  document.getElementById('inbox-channel-filter').addEventListener('change', e => {
    ctx.adapter.setChannelFilter(e.target.value);
    renderInboxView(ctx);
  });
}
