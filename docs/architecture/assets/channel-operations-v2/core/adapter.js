// =========================================================================
// UI <-> BACKEND FIREWALL ADAPTER
// =========================================================================
// All views (`views/*.js`) and UI primitives (`components/*.js`) read state
// and invoke mutations EXCLUSIVELY through this adapter.
//
// In preview mode, mutations run against in-memory seed data + localStorage.
// When MAH integrates this workbench into `components/app/public/`, ONLY this
// file needs to swap to real `/api/channel-state` and `POST /api/*` calls—
// UI views and CSS remain untouched, and future UI edits never touch `src/`.

import { ARTWORKS, CHANNEL_DEFS, createSeedProjects } from './mock-data.js';
import { I18N, getLang, setLang, marketName, cadenceLabel } from './i18n.js';

const UI_STORAGE_KEY = 'domore_workbench_preview_ui_v1';
export const VALID_VIEWS = ['inbox', 'tasks', 'assets', 'settings'];
export const VALID_FILTERS = ['replies', 'needs_assets', 'sent', 'system'];

export function createWorkbenchAdapter() {
  const state = {
    currentProjectId: 'domore',
    currentView: 'inbox',
    channelFilter: 'all',
    inboxFilter: 'replies',
    selectedMessageId: 'm1',
    assetFilter: 'all',
    projects: createSeedProjects()
  };

  function persistUiState() {
    try {
      localStorage.setItem(UI_STORAGE_KEY, JSON.stringify({
        uiLanguage: getLang(),
        currentView: state.currentView,
        currentProjectId: state.currentProjectId,
        inboxFilter: state.inboxFilter,
        channelFilter: state.channelFilter
      }));
    } catch {}
  }

  function restoreUiState() {
    try {
      const raw = localStorage.getItem(UI_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.uiLanguage && I18N[saved.uiLanguage]) setLang(saved.uiLanguage);
        if (saved.currentProjectId && state.projects[saved.currentProjectId]) state.currentProjectId = saved.currentProjectId;
        if (saved.inboxFilter && VALID_FILTERS.includes(saved.inboxFilter)) state.inboxFilter = saved.inboxFilter;
        if (saved.channelFilter && (saved.channelFilter === 'all' || CHANNEL_DEFS.some(c => c.id === saved.channelFilter))) {
          state.channelFilter = saved.channelFilter;
        }
        if (saved.currentView && VALID_VIEWS.includes(saved.currentView)) state.currentView = saved.currentView;
      }
    } catch {}
    const hashView = location.hash.replace(/^#/, '');
    if (VALID_VIEWS.includes(hashView)) state.currentView = hashView;
  }

  function currentProject() {
    return state.projects[state.currentProjectId];
  }

  function listProjects() {
    return Object.values(state.projects);
  }

  function activeTasks(proj = currentProject()) {
    return (proj.tasks || []).filter(t => t.enabled);
  }

  function selectProject(projectId) {
    if (!state.projects[projectId]) return;
    state.currentProjectId = projectId;
    state.channelFilter = 'all';
    const proj = currentProject();
    state.inboxFilter = proj.messages.some(m => m.category === 'replies') ? 'replies'
      : proj.messages.some(m => m.category === 'needs_assets') ? 'needs_assets' : 'sent';
    state.selectedMessageId = proj.messages.find(m => m.category === state.inboxFilter)?.id ?? proj.messages[0]?.id ?? null;
    persistUiState();
  }

  function setView(view) {
    state.currentView = VALID_VIEWS.includes(view) ? view : 'inbox';
    try { history.replaceState(null, '', '#' + state.currentView); } catch {}
    persistUiState();
  }

  function setLanguage(code) {
    setLang(code);
    persistUiState();
  }

  function setInboxFilter(filter) {
    state.inboxFilter = VALID_FILTERS.includes(filter) ? filter : 'replies';
    persistUiState();
  }

  function setChannelFilter(channel) {
    state.channelFilter = channel;
    persistUiState();
  }

  function setAssetFilter(filter) {
    state.assetFilter = filter;
  }

  function selectMessage(msgId) {
    const msg = currentProject().messages.find(m => m.id === msgId);
    if (msg) msg.unread = false;
    state.selectedMessageId = msgId;
  }

  // Backend integration hook: POST /api/projects (Phase 2)
  function createProject({ name, domain, siteUrl }) {
    const id = 'p' + Date.now();
    state.projects[id] = {
      id,
      name,
      avatar: name.slice(0, 1).toUpperCase(),
      domain: domain || '通用软件产品',
      siteUrl: siteUrl || 'https://example.com/',
      signature: name + ' Team',
      siteSynced: false,
      syncedAt: '尚未同步',
      timezone: 'Asia/Shanghai',
      tasks: [],
      facts: {
        summary: '点击「同步官网资料」后，系统会自动整理官网核心定位与功能事实。',
        capabilities: ['等待首次同步官网资料'],
        scenarios: ['同步后自动提取可引用场景'],
        languages: ['待检测官网语言版本']
      },
      missingAssetNudge: null,
      messages: [],
      assets: []
    };
    state.currentProjectId = id;
    state.channelFilter = 'all';
    setView('assets');
    return state.projects[id];
  }

  // Backend integration hook: POST /api/config (with expectedVersion + csrf)
  function saveProjectSettings(patch) {
    const proj = currentProject();
    proj.name = patch.name.trim() || proj.name;
    proj.domain = patch.domain.trim() || proj.domain;
    proj.avatar = proj.name.slice(0, 1).toUpperCase();
    proj.siteUrl = patch.siteUrl.trim() || proj.siteUrl;
    proj.signature = patch.signature.trim() || proj.signature;
    proj.timezone = patch.timezone || proj.timezone;
    return proj;
  }

  // Backend integration hook: POST /api/materials/import
  function syncWebsite() {
    const proj = currentProject();
    proj.siteSynced = true;
    proj.syncedAt = '刚刚同步';
    if (proj.facts.capabilities[0]?.includes('等待首次同步')) {
      proj.facts = {
        summary: `${proj.name} 面向「${proj.domain}」场景，帮助目标用户更高效地完成核心日常工作流（已从 ${proj.siteUrl} 核对提取）。`,
        capabilities: [`围绕「${proj.domain}」的核心功能闭环`, '官网公开说明已逐条核对来源', '不虚构未公开的定价、用户数或权益'],
        scenarios: ['核心落地场景一（来源：官网首页）', '核心落地场景二（来源：功能介绍页）'],
        languages: [`主站页面（${proj.siteUrl}）`]
      };
    }
    return proj;
  }

  // Backend integration hook: POST /api/run-control/enable | stop + /api/schedule/bind
  function toggleTask(taskId, enabled) {
    const proj = currentProject();
    const task = proj.tasks.find(t => t.id === taskId);
    if (!task) return { ok: false, reason: 'not_found' };
    if (enabled && !proj.siteSynced) return { ok: false, reason: 'site_unsynced' };
    task.enabled = enabled;
    return { ok: true, task };
  }

  // Backend integration hook: POST /api/tasks (Phase 2 multi-channel MAH schedules)
  function createTask({ channel, cadence, runTime, dailyLimit, markets }) {
    const proj = currentProject();
    const task = {
      id: 't-' + Date.now(),
      channel,
      scheduleId: `mah-sched-${proj.id}-${channel}`,
      enabled: false,
      cadence,
      runTime,
      markets,
      dailyLimit,
      lastRun: '尚未运行 · 打开开关后按设定时间执行首轮搜寻',
      marketProgress: markets.map(code => ({
        country: marketName(code),
        state: '等待首轮搜寻',
        desc: `开启任务后于下一次 ${cadenceLabel(cadence)} ${runTime} 开始搜寻`
      }))
    };
    proj.tasks.push(task);
    return task;
  }

  function updateTask(taskId, { cadence, runTime, dailyLimit, markets }) {
    const task = currentProject().tasks.find(t => t.id === taskId);
    if (!task || task.enabled) return null;
    task.cadence = cadence;
    task.runTime = runTime;
    task.dailyLimit = dailyLimit;
    task.markets = markets;
    return task;
  }

  function deleteTask(taskId) {
    const proj = currentProject();
    proj.tasks = proj.tasks.filter(t => t.id !== taskId);
  }

  // Backend integration hook: POST /api/schedule/tick (controlled dry-run)
  function dryRunTask(taskId) {
    const proj = currentProject();
    const task = proj.tasks.find(t => t.id === taskId);
    if (!task || !proj.siteSynced) return false;
    const firstCountry = task.markets[0] === 'DE' ? '德国' : task.markets[0] === 'GB' ? '英国' : task.markets[0] === 'FR' ? '法国' : task.markets[0] === 'JP' ? '日本' : '全球';
    if (task.channel === 'directories') {
      proj.messages.unshift({
        id: 'd' + Date.now(),
        channel: 'directories',
        category: 'needs_assets',
        actionType: 'manual_form',
        unread: true,
        media: 'AlternativeTo',
        country: firstCountry,
        time: '刚刚',
        email: 'alternativeto.net/submit',
        submitUrl: 'https://alternativeto.net/',
        status: '需人工网页提交 · 已备好填写包',
        summary: '需登录账号过验证提交，已备好英文填写包和配图。',
        formFields: [
          { label: '产品名称（Tool Name）', value: proj.name },
          { label: '产品简介（Description）', value: proj.facts.summary },
          { label: '官网地址（Website URL）', value: proj.siteUrl }
        ],
        attachments: [{ title: proj.assets[0]?.title || 'DoMore 应用图标 Logo', specs: proj.assets[0]?.specs || 'PNG · 1024 × 1024 · 透明底', ready: proj.assets.length > 0 }]
      });
      task.lastRun = '刚刚试跑 · 新发现 1 个高匹配目录站，已备好填写包送入「收件与待办」';
    } else if (task.channel === 'appstores') {
      proj.messages.unshift({
        id: 'ap' + Date.now(),
        channel: 'appstores',
        category: 'needs_assets',
        actionType: 'missing_assets',
        unread: true,
        media: 'MacUpdate Directory',
        country: firstCountry,
        time: '刚刚',
        email: 'macupdate.com/submit',
        status: '缺 1 项材料',
        summary: '官网信息已填入，补齐 1 张应用商店展示截图后即可提交。',
        pitch: `Software listing for ${proj.name} (${proj.siteUrl}).`,
        requirements: [
          { id: 'ar1', kind: 'auto', title: '官网基础信息与下载入口', desc: `已从 ${proj.siteUrl} 同步并校验`, done: true },
          { id: 'ar2', kind: 'asset', hasLibraryCandidates: proj.assets.length > 0, title: '产品实际使用截图（至少 2 张）', desc: '要求 16:9 高清 PNG', preset: `${proj.name} 主图`, done: false, matchedValue: '' }
        ]
      });
      task.lastRun = '刚刚试跑 · 新发现 1 家软件下载站，已送入「待我处理」';
    } else {
      proj.messages.unshift({
        id: 'ms' + Date.now(),
        channel: 'media',
        category: 'sent',
        unread: false,
        media: 'Vertical Weekly',
        country: firstCountry,
        time: '刚刚',
        email: 'tips@vertical-weekly.example',
        status: '已发送 · 等待回信',
        summary: '已完成首轮核实与现写现投（受控模拟模式）。',
        original: '已发出首信，尚未收到回复。',
        pitch: `Subject: ${proj.name} — ${proj.domain}`
      });
      task.lastRun = '刚刚试跑 · 完成 1 家垂类媒体投递（受控模拟）';
    }
    state.channelFilter = 'all';
    state.inboxFilter = proj.messages[0].category;
    return true;
  }

  // Backend integration hook: POST /api/submission/mark-manual-submitted (Phase 2)
  function markManualSubmitted(msgId, { receiptUrl, note }) {
    const msg = currentProject().messages.find(m => m.id === msgId);
    if (!msg) return;
    msg.category = 'sent';
    msg.unread = false;
    msg.time = '刚刚';
    msg.status = '已人工网页提交';
    msg.original = (receiptUrl ? 'Receipt URL: ' + receiptUrl + '\n' : '') + (note || 'Archived after manual web-form submission.');
    msg.pitch = 'Submitted via Quick Form Copy-Paste Kit.';
  }

  // Backend integration hook: POST /api/local-writing/restore-materials
  function markAssetsReady(msgId) {
    const proj = currentProject();
    const msg = proj.messages.find(m => m.id === msgId);
    if (!msg) return;
    msg.category = 'sent';
    msg.unread = false;
    msg.status = '材料已补齐 · 已加入投递';
    msg.original = '已补齐全部所需图片与补充说明，已恢复至今日可投递队列（受控模拟模式，正式发送保持关闭）。';
    if (msg.media === 'Macwelt') proj.missingAssetNudge = null;
  }

  // Backend integration hook: POST /api/editorial-ledger/disposition (temporary_skip)
  function skipMessage(msgId) {
    const proj = currentProject();
    const msg = proj.messages.find(m => m.id === msgId);
    proj.messages = proj.messages.filter(m => m.id !== msgId);
    if (msg?.media === 'Macwelt') proj.missingAssetNudge = null;
  }

  // Backend integration hook: POST /api/assets (Phase 2)
  function addAsset({ type, title, purpose, specs, imageDataUrl, presetPurpose, skipAutoAttach }) {
    const proj = currentProject();
    const asset = {
      id: 'a' + Date.now(),
      type,
      title: title || 'New Asset',
      purpose: purpose || 'Media outreach visual',
      specs,
      imageDataUrl,
      art: type === 'video' ? ARTWORKS.demoVideo : ARTWORKS.quickCapture
    };
    proj.assets.unshift(asset);
    if (presetPurpose && presetPurpose.includes('Macwelt')) {
      proj.missingAssetNudge = null;
      const macwelt = proj.messages.find(m => m.media === 'Macwelt' && m.requirements);
      const coverReq = macwelt?.requirements.find(r => r.id === 'r3');
      if (coverReq && !skipAutoAttach) { coverReq.done = true; coverReq.matchedValue = asset.title; }
    }
    return asset;
  }

  function updateAsset(assetId, { title, purpose }) {
    const asset = currentProject().assets.find(a => a.id === assetId);
    if (!asset) return;
    if (title) asset.title = title;
    if (purpose) asset.purpose = purpose;
  }

  function deleteAsset(assetId) {
    const proj = currentProject();
    proj.assets = proj.assets.filter(a => a.id !== assetId);
  }

  return {
    state,
    restoreUiState,
    persistUiState,
    currentProject,
    listProjects,
    activeTasks,
    selectProject,
    setView,
    setLanguage,
    setInboxFilter,
    setChannelFilter,
    setAssetFilter,
    selectMessage,
    createProject,
    saveProjectSettings,
    syncWebsite,
    toggleTask,
    createTask,
    updateTask,
    deleteTask,
    dryRunTask,
    markManualSubmitted,
    markAssetsReady,
    skipMessage,
    addAsset,
    updateAsset,
    deleteAsset
  };
}
