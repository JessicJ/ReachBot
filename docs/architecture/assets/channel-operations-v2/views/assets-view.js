// View 3: Product & Assets (Official Website Facts + Shared Visual Press Kit)

import { t, lt, ltime } from '../core/i18n.js';
import { openModal, closeModal, makeModalField, makeModalSelect, showToast } from '../components/modal.js';

export function openUploadAssetModal({ adapter, onRenderAll }, presetPurpose = '', onSaved = null) {
  openModal(t('modal_upload_title'), body => {
    let uploadedDataUrl = null;
    let detectedSpecs = 'JPG · 1200 × 630';

    const drop = document.createElement('label');
    drop.className = 'dropzone';
    drop.textContent = t('modal_dropzone');
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*,video/*';
    fileInput.hidden = true;
    drop.append(fileInput);

    const titleField = makeModalField(t('modal_asset_name'), 'input', presetPurpose ? presetPurpose.split('（')[0] : '');
    const typeField = makeModalSelect(
      t('modal_asset_cat'),
      [['screenshot', t('asset_screenshot')], ['video', t('asset_video')], ['brand', t('asset_brand')]],
      presetPurpose.includes('封面') ? 'brand' : 'screenshot'
    );
    const purposeField = makeModalField(t('modal_asset_purpose'), 'input', presetPurpose || '');

    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      titleField.input.value = f.name.replace(/\.[^.]+$/, '');
      drop.textContent = f.name;
      detectedSpecs = (f.type.split('/')[1] || 'FILE').toUpperCase() + ' · ' + Math.max(1, Math.round(f.size / 1024)) + ' KB';
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => { uploadedDataUrl = reader.result; };
        reader.readAsDataURL(f);
      }
    });

    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'btn-primary'; save.textContent = onSaved ? t('modal_upload_link') : t('modal_upload_add');
    save.onclick = () => {
      const asset = adapter.addAsset({
        type: typeField.select.value,
        title: titleField.input.value.trim(),
        purpose: purposeField.input.value.trim(),
        specs: detectedSpecs,
        imageDataUrl: uploadedDataUrl,
        presetPurpose,
        skipAutoAttach: Boolean(onSaved)
      });
      closeModal();
      if (onSaved) onSaved(asset.title);
      else onRenderAll();
    };
    footer.append(cancel, save);
    body.append(drop, titleField.wrap, typeField.wrap, purposeField.wrap, footer);
  });
}

function openEditAssetModal({ adapter, onRenderAll }, asset) {
  openModal(t('modal_edit_asset'), body => {
    const titleField = makeModalField(t('modal_asset_name'), 'input', lt(asset.title));
    const purposeField = makeModalField(t('modal_asset_purpose'), 'input', lt(asset.purpose));
    const specNote = document.createElement('p');
    specNote.className = 'section-sub';
    specNote.textContent = t('modal_specs', { specs: lt(asset.specs) });

    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'btn-text'; del.style.color = 'var(--danger)'; del.style.marginRight = 'auto';
    del.textContent = t('modal_delete_asset');
    del.onclick = () => {
      adapter.deleteAsset(asset.id);
      closeModal();
      onRenderAll();
    };
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'btn-text'; cancel.textContent = t('cancel'); cancel.onclick = closeModal;
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'btn-primary'; save.textContent = t('save');
    save.onclick = () => {
      adapter.updateAsset(asset.id, {
        title: titleField.input.value.trim(),
        purpose: purposeField.input.value.trim()
      });
      closeModal();
      onRenderAll();
    };
    footer.append(del, cancel, save);
    body.append(titleField.wrap, purposeField.wrap, specNote, footer);
  });
}

export function renderAssetsView({ adapter, onRenderAll, onNavigate }) {
  const proj = adapter.currentProject();
  document.getElementById('sync-meta').textContent = t('sync_meta', { url: proj.siteUrl, time: ltime(proj.syncedAt) });

  const nextBar = document.getElementById('assets-next-bar');
  const nextText = document.getElementById('assets-next-text');
  const nextBtn = document.getElementById('btn-assets-go-tasks');
  if (!proj.tasks.length) {
    nextBar.hidden = false;
    if (!proj.siteSynced) {
      nextText.textContent = t('assets_next_nosync');
      nextBtn.textContent = t('btn_sync_now');
      nextBtn.onclick = () => {
        adapter.syncWebsite();
        onRenderAll();
        showToast(t('toast_synced'));
      };
    } else {
      nextText.textContent = t('assets_next_ready');
      nextBtn.textContent = t('btn_go_create_task');
      nextBtn.onclick = () => onNavigate('tasks');
    }
  } else {
    nextBar.hidden = true;
  }

  const factsGrid = document.getElementById('product-facts-grid');
  factsGrid.replaceChildren();

  const col1 = document.createElement('div');
  col1.className = 'fact-col';
  const h1 = document.createElement('h3'); h1.textContent = t('facts_col1');
  const lead = document.createElement('p'); lead.className = 'fact-lead'; lead.textContent = lt(proj.facts.summary);
  const ul1 = document.createElement('ul'); ul1.className = 'fact-list';
  for (const c of proj.facts.capabilities) { const li = document.createElement('li'); li.textContent = lt(c); ul1.append(li); }
  col1.append(h1, lead, ul1);

  const col2 = document.createElement('div');
  col2.className = 'fact-col';
  const h2 = document.createElement('h3'); h2.textContent = t('facts_col2');
  const ul2 = document.createElement('ul'); ul2.className = 'fact-list';
  for (const s of proj.facts.scenarios) { const li = document.createElement('li'); li.textContent = lt(s); ul2.append(li); }
  col2.append(h2, ul2);

  const col3 = document.createElement('div');
  col3.className = 'fact-col';
  const h3 = document.createElement('h3'); h3.textContent = t('facts_col3');
  const ul3 = document.createElement('ul'); ul3.className = 'fact-list';
  for (const l of proj.facts.languages) { const li = document.createElement('li'); li.textContent = lt(l); ul3.append(li); }
  col3.append(h3, ul3);

  factsGrid.append(col1, col2, col3);

  const nudge = document.getElementById('asset-nudge');
  if (proj.missingAssetNudge) {
    nudge.hidden = false;
    document.getElementById('asset-nudge-text').textContent = lt(proj.missingAssetNudge);
  } else {
    nudge.hidden = true;
  }

  document.querySelectorAll('.asset-filter-bar .filter-tab').forEach(btn => {
    btn.setAttribute('aria-selected', String(btn.dataset.assetFilter === adapter.state.assetFilter));
  });

  const gallery = document.getElementById('asset-gallery');
  gallery.replaceChildren();
  const list = proj.assets.filter(a => adapter.state.assetFilter === 'all' || a.type === adapter.state.assetFilter);
  for (const asset of list) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'asset-item';

    const thumb = document.createElement('div');
    thumb.className = 'asset-thumb';
    if (asset.imageDataUrl) {
      const img = document.createElement('img');
      img.src = asset.imageDataUrl;
      img.alt = asset.title;
      thumb.append(img);
    } else {
      thumb.innerHTML = asset.art;
    }

    const info = document.createElement('div');
    info.className = 'asset-info';
    const titleEl = document.createElement('span'); titleEl.className = 'asset-title'; titleEl.textContent = lt(asset.title);
    const purpose = document.createElement('span'); purpose.className = 'asset-purpose'; purpose.textContent = lt(asset.purpose);
    const specs = document.createElement('span'); specs.className = 'asset-specs'; specs.textContent = lt(asset.specs);
    info.append(titleEl, purpose, specs);

    card.append(thumb, info);
    card.addEventListener('click', () => openEditAssetModal({ adapter, onRenderAll }, asset));
    gallery.append(card);
  }
}

export function bindAssetsEvents({ adapter, onRenderAll }) {
  document.querySelectorAll('.asset-filter-bar .filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      adapter.setAssetFilter(btn.dataset.assetFilter);
      onRenderAll();
    });
  });
  document.getElementById('btn-sync-site').addEventListener('click', () => {
    adapter.syncWebsite();
    onRenderAll();
    showToast(t('toast_synced'));
  });
  document.getElementById('btn-version-history').addEventListener('click', () => {
    openModal(t('modal_ver_title'), body => {
      const p1 = document.createElement('p'); p1.textContent = 'v2 · 2026-12-01 18:20';
      const p2 = document.createElement('p'); p2.style.color = 'var(--text-muted)'; p2.textContent = 'v1 · 2026-11-27 11:48';
      body.append(p1, p2);
    });
  });
  document.getElementById('btn-open-upload').addEventListener('click', () => openUploadAssetModal({ adapter, onRenderAll }));
  document.getElementById('btn-nudge-upload').addEventListener('click', () => openUploadAssetModal({ adapter, onRenderAll }, 'Macwelt 横版封面图（1200 × 630 JPG）'));
}
