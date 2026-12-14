// Bespoke inline SVG product artworks and initial preview seed data.
// When MAH integrates this workbench into components/app, this file is only used
// for offline design preview or fixtures; production reads from core/adapter.js -> /api/channel-state.

export const ARTWORKS = {
  lightUI: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="400" fill="#eef2f6"/>
    <rect x="44" y="34" width="552" height="332" rx="16" fill="#ffffff" stroke="#dce3ec"/>
    <rect x="44" y="34" width="144" height="332" rx="16" fill="#f6f8fa"/>
    <rect x="174" y="34" width="14" height="332" fill="#f6f8fa"/>
    <line x1="188" y1="34" x2="188" y2="366" stroke="#e5ebf1"/>
    <circle cx="68" cy="58" r="5" fill="#f87171"/><circle cx="84" cy="58" r="5" fill="#fbbf24"/><circle cx="100" cy="58" r="5" fill="#4ade80"/>
    <rect x="64" y="88" width="104" height="24" rx="6" fill="#e8f1fe"/>
    <rect x="74" y="96" width="64" height="8" rx="4" fill="#0a66e6"/>
    <rect x="64" y="124" width="84" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="64" y="146" width="96" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="64" y="168" width="72" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="216" y="64" width="160" height="16" rx="6" fill="#111827"/>
    <rect x="216" y="92" width="260" height="8" rx="4" fill="#94a3b8"/>
    <rect x="216" y="122" width="352" height="62" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <rect x="234" y="138" width="140" height="10" rx="5" fill="#334155"/>
    <rect x="234" y="158" width="280" height="8" rx="4" fill="#94a3b8"/>
    <rect x="216" y="198" width="168" height="140" rx="10" fill="#f8fafc" stroke="#e2e8f0"/>
    <rect x="400" y="198" width="168" height="140" rx="10" fill="#eff6ff" stroke="#bfdbfe"/>
    <rect x="234" y="218" width="90" height="10" rx="5" fill="#475569"/>
    <rect x="234" y="242" width="128" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="234" y="260" width="112" height="8" rx="4" fill="#cbd5e1"/>
    <rect x="418" y="218" width="96" height="10" rx="5" fill="#0a66e6"/>
    <rect x="418" y="242" width="124" height="8" rx="4" fill="#93c5fd"/>
    <rect x="418" y="260" width="102" height="8" rx="4" fill="#93c5fd"/>
  </svg>`,
  darkUI: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="400" fill="#0f172a"/>
    <rect x="44" y="34" width="552" height="332" rx="16" fill="#182235" stroke="#293548"/>
    <rect x="44" y="34" width="144" height="332" rx="16" fill="#131c2e"/>
    <line x1="188" y1="34" x2="188" y2="366" stroke="#293548"/>
    <circle cx="68" cy="58" r="5" fill="#ef4444"/><circle cx="84" cy="58" r="5" fill="#f59e0b"/><circle cx="100" cy="58" r="5" fill="#22c55e"/>
    <rect x="64" y="88" width="104" height="24" rx="6" fill="#1e3a5f"/>
    <rect x="74" y="96" width="64" height="8" rx="4" fill="#60a5fa"/>
    <rect x="64" y="124" width="84" height="8" rx="4" fill="#475569"/>
    <rect x="64" y="146" width="96" height="8" rx="4" fill="#475569"/>
    <rect x="216" y="64" width="180" height="16" rx="6" fill="#f8fafc"/>
    <rect x="216" y="92" width="250" height="8" rx="4" fill="#64748b"/>
    <rect x="216" y="122" width="352" height="72" rx="10" fill="#1e293b" stroke="#334155"/>
    <rect x="234" y="140" width="160" height="10" rx="5" fill="#e2e8f0"/>
    <rect x="234" y="162" width="290" height="8" rx="4" fill="#64748b"/>
    <rect x="216" y="210" width="352" height="128" rx="10" fill="#1e293b" stroke="#334155"/>
    <rect x="234" y="230" width="110" height="10" rx="5" fill="#38bdf8"/>
    <rect x="234" y="254" width="300" height="8" rx="4" fill="#475569"/>
    <rect x="234" y="274" width="240" height="8" rx="4" fill="#475569"/>
    <rect x="234" y="294" width="270" height="8" rx="4" fill="#475569"/>
  </svg>`,
  demoVideo: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#111827"/><stop offset="100%" stop-color="#1e3a5f"/></linearGradient></defs>
    <rect width="640" height="400" fill="url(#vg)"/>
    <rect x="68" y="48" width="504" height="280" rx="14" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)"/>
    <circle cx="320" cy="188" r="36" fill="rgba(255,255,255,0.92)"/>
    <polygon points="311,172 340,188 311,204" fill="#111827"/>
    <rect x="68" y="346" width="504" height="6" rx="3" fill="rgba(255,255,255,0.2)"/>
    <rect x="68" y="346" width="184" height="6" rx="3" fill="#60a5fa"/>
    <rect x="506" y="294" width="52" height="22" rx="6" fill="rgba(15,23,42,0.72)"/>
    <text x="532" y="309" text-anchor="middle" fill="#ffffff" font-family="-apple-system,sans-serif" font-size="12" font-weight="600">0:30</text>
  </svg>`,
  brandIcon: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="400" fill="#f3f5f7"/>
    <rect x="232" y="112" width="176" height="176" rx="40" fill="#111827"/>
    <path d="M294 166h34c26 0 44 16 44 34s-18 34-44 34h-34V166zm22 18v32h12c14 0 22-6 22-16s-8-16-22-16h-12z" fill="#ffffff"/>
    <circle cx="378" cy="150" r="10" fill="#0a66e6"/>
  </svg>`,
  quickCapture: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="400" fill="#e8eef5"/>
    <rect x="0" y="0" width="640" height="28" fill="rgba(255,255,255,0.85)"/>
    <rect x="132" y="88" width="376" height="214" rx="18" fill="#ffffff" stroke="#d5dde7"/>
    <rect x="160" y="116" width="180" height="14" rx="6" fill="#111827"/>
    <rect x="160" y="148" width="320" height="42" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
    <rect x="176" y="165" width="160" height="8" rx="4" fill="#64748b"/>
    <rect x="160" y="210" width="210" height="10" rx="5" fill="#94a3b8"/>
    <rect x="160" y="232" width="140" height="10" rx="5" fill="#cbd5e1"/>
    <rect x="392" y="244" width="88" height="32" rx="8" fill="#0a66e6"/>
  </svg>`,
  landiHero: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="400" fill="#ecfdf5"/>
    <rect x="88" y="48" width="464" height="304" rx="18" fill="#ffffff" stroke="#bbf7d0"/>
    <rect x="120" y="86" width="190" height="18" rx="6" fill="#065f46"/>
    <rect x="120" y="118" width="340" height="10" rx="5" fill="#6ee7b7"/>
    <rect x="120" y="156" width="188" height="156" rx="12" fill="#f0fdf4" stroke="#d1fae5"/>
    <rect x="328" y="156" width="188" height="156" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
  </svg>`
};

export const CHANNEL_DEFS = [
  { id: 'media' },
  { id: 'directories' },
  { id: 'appstores' }
];

export const ALL_MARKETS = [
  { code: 'DE' },
  { code: 'GB' },
  { code: 'FR' },
  { code: 'JP' },
  { code: 'GLOBAL' }
];

export const CADENCE_CODES = ['daily', 'weekdays', 'mwf'];

export function createSeedProjects() {
  return {
    domore: {
      id: 'domore',
      name: 'DoMore',
      avatar: 'D',
      domain: '效率办公软件 · 个人与小团队',
      siteUrl: 'https://app.domore.bot/',
      signature: 'DoMore Team',
      siteSynced: true,
      syncedAt: '12 月 1 日 18:20',
      timezone: 'Asia/Shanghai',
      tasks: [
        {
          id: 't-domore-media',
          channel: 'media',
          scheduleId: 'mah-sched-domore-media',
          enabled: true,
          cadence: 'daily',
          runTime: '10:00',
          markets: ['DE', 'GB'],
          dailyLimit: 3,
          lastRun: '今天 10:00 · 查收 1 封新回信，新投 1 家，1 家转待我处理',
          marketProgress: [
            { country: '德国', state: '搜寻中', desc: '首轮当地关键词进行中，今日额度 3/3 已用完，明日 10:00 接着上次位置继续' },
            { country: '英国', state: '搜寻结束 · 有待处理', desc: '已完成约定搜索与 2 轮当地关键词补查，暂无新增公开入口' }
          ]
        },
        {
          id: 't-domore-dir',
          channel: 'directories',
          scheduleId: 'mah-sched-domore-dir',
          enabled: false,
          cadence: 'mwf',
          runTime: '14:00',
          markets: ['GLOBAL', 'DE'],
          dailyLimit: 3,
          lastRun: '11 月 30 日 14:00 · 发现 2 个高匹配目录并已生成填写包（任务当前已关闭）',
          marketProgress: [
            { country: '全球', state: '任务已关闭', desc: '已发现 Futurepedia（待人工网页提交），开启任务后按周期继续搜寻' },
            { country: '德国', state: '任务已关闭', desc: '已发现 heise Download（缺 2 项材料），开启任务后按周期继续搜寻' }
          ]
        }
      ],
      facts: {
        summary: '帮助个人与小团队把会议记录、语音和零散想法自动整理成清晰可执行的待办清单与后续行动。',
        capabilities: ['会议内容自动提炼行动项', '跨设备快速语音与文字记录', '清晰的任务优先级与每日回顾'],
        scenarios: ['跨语言远程会议纪要自动拆解', '自由职业者日常灵感与客户跟进', '小团队周会行动项追踪'],
        languages: ['英文主站（app.domore.bot）', '德语本地化页面（/de/）', '日语介绍页面（仅网页内容）']
      },
      missingAssetNudge: 'Macwelt 投稿表单需要 1200 × 630 JPG 横版封面图，目前素材库缺少该尺寸。',
      messages: [
        {
          id: 'm1',
          channel: 'media',
          category: 'replies',
          unread: true,
          media: 'appgefahren.de',
          country: '德国',
          time: '今天 09:42',
          email: 'editor1@outlet1.example',
          status: '编辑真人回复',
          summary: '计划下周推荐，需补 2 张深色截图和 30 秒演示视频。',
          assetMatch: '素材库已具备：DoMore 主界面截图（深色）、30 秒会议整理演示视频',
          original: 'Hallo DoMore Team,\n\nvielen Dank für die Vorstellung! Das Meeting-Notizen-Szenario passt sehr gut in unsere App-Kurzvorstellungen nächste Woche.\n\nKönntet ihr uns noch zwei hochauflösende Screenshots im Dark Mode sowie ein kurzes 30-Sekunden-Demo-Video schicken? Dann nehmen wir euch gerne mit auf.\n\nViele Grüße\nFabian · appgefahren Redaktion',
          pitch: '此前投递（11 月 28 日）：向编辑部介绍了 DoMore 的远程会议纪要自动整理为行动项的场景，并附上官网德语页面链接。'
        },
        {
          id: 'm2',
          channel: 'media',
          category: 'replies',
          unread: true,
          media: 'MacStories Weekly',
          country: '英国',
          time: '昨天 19:15',
          email: 'editor2@outlet2.example',
          status: '编辑真人回复',
          summary: '询问 macOS 离线记录、全局快捷键及当前定价。',
          assetMatch: null,
          original: 'Hi DoMore Team,\n\nThanks for reaching out. Quick question before we test it for the newsletter: does the Mac app support offline capture and global shortcuts? Also, could you confirm your current pricing tiers?\n\nBest,\nJohn',
          pitch: '此前投递（11 月 26 日）：聚焦菜单栏快速捕捉灵感与自动整理场景，附英文官网链接。'
        },
        {
          id: 'm3',
          channel: 'media',
          category: 'replies',
          unread: false,
          media: 'Caschys Blog',
          country: '德国',
          time: '11 月 30 日',
          email: 'editor3@outlet3.example',
          status: '有条件重联',
          summary: '12 月初排期已满，建议重大更新或 Windows 版发布后再联。',
          assetMatch: null,
          original: 'Hallo,\n\ndanke für den Hinweis. Für Anfang Dezember sind unsere App-Slots leider schon voll. Meldet euch gerne wieder, sobald ein größeres Update oder eine Windows-Version erscheint.\n\nBeste Grüße',
          pitch: '此前投递（11 月 25 日）：发送了核心功能简介与德语官网入口。'
        },
        {
          id: 'm4',
          channel: 'media',
          category: 'sent',
          unread: false,
          media: 't3n Magazin',
          country: '德国',
          time: '昨天 10:06',
          email: 'editor4@outlet4.example',
          status: '已发送 · 等待回信',
          summary: '已投递「会议自动提炼待办」场景，附主界面浅色截图。',
          assetMatch: null,
          original: '尚未收到编辑回复。按当前节奏，若两周内无回信且该编辑部允许跟进，系统将最多提醒一次。',
          pitch: 'Betreff: Kurzvorstellung: DoMore verwandelt Meeting-Notizen automatisch in Aufgaben...'
        },
        {
          id: 'm10',
          channel: 'directories',
          category: 'needs_assets',
          actionType: 'manual_form',
          unread: true,
          media: 'Futurepedia',
          country: '全球',
          time: '今天 11:05',
          email: 'futurepedia.io/submit-tool',
          submitUrl: 'https://www.futurepedia.io/submit-tool',
          status: '需人工网页提交 · 已备好填写包',
          summary: '需登录账号过验证提交，已备好英文填写包和配图。',
          formFields: [
            { label: '产品名称（Tool Name）', value: 'DoMore' },
            { label: '一句话标语（Tagline · 60 字符内）', value: 'Turn meeting notes and voice ideas into clear action items' },
            { label: '产品简介（Description）', value: 'DoMore helps individuals and small teams automatically turn meeting notes, voice memos, and scattered ideas into structured, actionable tasks with fast desktop capture and daily review.' },
            { label: '建议分类与标签（Categories）', value: 'Productivity, Task Management, Meeting Assistant' },
            { label: '官网地址（Website URL）', value: 'https://app.domore.bot/' }
          ],
          attachments: [
            { title: 'DoMore 应用图标 Logo', specs: 'PNG · 1024 × 1024 · 透明底', ready: true },
            { title: 'DoMore 主界面截图（浅色 & 深色）', specs: 'PNG · 2560 × 1440 · 共 2 张', ready: true }
          ]
        },
        {
          id: 'm5',
          channel: 'media',
          category: 'needs_assets',
          actionType: 'missing_assets',
          unread: true,
          media: 'Macwelt',
          country: '德国',
          time: '今天 10:12',
          email: 'macwelt.de/submit',
          status: '缺 1 项素材',
          summary: '德语稿件已就绪，只差 1 张 1200 × 630 横版封面图。',
          pitch: 'Betreff: DoMore für Mac — Meeting-Notizen direkt in klare Aufgaben verwandeln\n\nHallo Macwelt Redaktion, DoMore hilft Einzelpersonen und kleinen Teams, Meeting-Notizen und kurze Sprachideen automatisch in konkrete Aufgaben zu strukturieren (https://app.domore.bot/de/).',
          requirements: [
            { id: 'r1', kind: 'auto', title: '官网产品信息与链接', desc: '已自动引用 app.domore.bot/de/ 核对事实', done: true },
            { id: 'r2', kind: 'draft', title: '德语投稿正文草稿', desc: '已按编辑部字数与格式核对通过，署名 DoMore Team', done: true },
            { id: 'r3', kind: 'asset', hasLibraryCandidates: false, title: '横版封面图（1 张）', desc: '要求 JPG / PNG · 1200 × 630，目前素材库缺少该尺寸', preset: 'Macwelt 横版封面图（1200 × 630）', done: false, matchedValue: '' }
          ]
        },
        {
          id: 'm9',
          channel: 'directories',
          category: 'needs_assets',
          actionType: 'missing_assets',
          unread: true,
          media: 'heise Download',
          country: '德国',
          time: '昨天 16:40',
          email: 'heise.de/download',
          status: '缺 2 项材料',
          summary: '需挑选 2 张真实使用截图，并补充一句核心差异说明。',
          pitch: 'Betreff: DoMore Software-Eintrag — Meeting-Notizen automatisch in Aufgaben strukturieren.',
          requirements: [
            { id: 'hr1', kind: 'auto', title: '官网基础信息与下载入口', desc: '已从 app.domore.bot 同步并校验', done: true },
            { id: 'hr2', kind: 'asset', hasLibraryCandidates: true, title: '产品实际使用截图（至少 2 张）', desc: '要求 16:9 高清 PNG；素材库已有符合规格的截图，请挑选 2 张或上传新图', preset: 'heise 真实使用截图（16:9 PNG）', done: false, matchedValue: '' },
            { id: 'hr3', kind: 'note', title: '核心差异一句话说明（表单必填项）', desc: '媒体表单要求补充：与传统待办软件相比的最大区别（限 120 字）', placeholder: '例如：无需手动整理清单，直接把会议纪要和口述想法自动拆解成可执行行动项。', done: false, matchedValue: '' }
          ]
        },
        {
          id: 'm6',
          channel: 'media',
          category: 'sent',
          unread: false,
          media: 'The Sweet Setup',
          country: '英国',
          time: '11 月 29 日',
          email: 'editor5@outlet5.example',
          status: '已跟进 1 次',
          summary: '已完成约定周期内的唯一一次跟进，不再自动打扰。',
          assetMatch: null,
          original: '已按规则完成最多一次跟进，如收到编辑回复将自动出现在「编辑回信」列表。',
          pitch: 'Subject: Follow-up: DoMore for Mac quick capture & meeting action items'
        },
        {
          id: 'm7',
          channel: 'media',
          category: 'system',
          unread: false,
          media: 'iFun.de',
          country: '德国',
          time: '昨天 10:08',
          email: 'editor6@outlet6.example',
          status: '自动回执',
          summary: '编辑部自动收件确认，已静音归档。',
          assetMatch: null,
          original: 'Vielen Dank für deine E-Mail an die iFun-Redaktion. Dies ist eine automatische Eingangsbestätigung.',
          pitch: '已关联 11 月 30 日首次投递线程。'
        },
        {
          id: 'm8',
          channel: 'media',
          category: 'system',
          unread: false,
          media: 'TechRadar Apps',
          country: '英国',
          time: '11 月 28 日',
          email: 'apps-old@techradar.example',
          status: '退信',
          summary: '旧投稿邮箱失效退信，已自动停止重试。',
          assetMatch: null,
          original: '550 5.1.1 The email account that you tried to reach does not exist.',
          pitch: '已标记异常并保留记录，不会重复发送。'
        }
      ],
      assets: [
        { id: 'a1', type: 'screenshot', title: 'DoMore 主界面截图（浅色）', purpose: '产品主界面与工作流展示', specs: 'PNG · 2560 × 1440', art: ARTWORKS.lightUI },
        { id: 'a2', type: 'screenshot', title: 'DoMore 主界面截图（深色）', purpose: '深色主题评测与科技媒体配图', specs: 'PNG · 2560 × 1440', art: ARTWORKS.darkUI },
        { id: 'a3', type: 'video', title: '30 秒会议整理演示视频', purpose: '演示会议记录自动生成待办全过程', specs: 'MP4 · 1920 × 1080 · 0:30', art: ARTWORKS.demoVideo },
        { id: 'a4', type: 'brand', title: 'DoMore 应用图标 Logo', purpose: '媒体栏目列表与图标展示', specs: 'PNG · 1024 × 1024 · 透明底', art: ARTWORKS.brandIcon },
        { id: 'a5', type: 'screenshot', title: '菜单栏快速记录浮窗', purpose: '效率与快捷键使用场景配图', specs: 'PNG · 1920 × 1200', art: ARTWORKS.quickCapture }
      ]
    },
    landi: {
      id: 'landi',
      name: 'Landi Next',
      avatar: 'L',
      domain: '海外旅行与本地美食 · 自由行用户',
      siteUrl: 'https://landi.app/',
      signature: 'Landi Team',
      siteSynced: true,
      syncedAt: '今天 08:15',
      timezone: 'Europe/London',
      tasks: [
        {
          id: 't-landi-media',
          channel: 'media',
          scheduleId: 'mah-sched-landi-media',
          enabled: true,
          cadence: 'daily',
          runTime: '09:30',
          markets: ['GB'],
          dailyLimit: 2,
          lastRun: '今天 09:30 · 查收 1 封新回信（Wallpaper* Travel）',
          marketProgress: [
            { country: '英国', state: '搜寻中', desc: '旅行与本地美食垂类媒体首轮搜寻中，明日 09:30 继续推进' }
          ]
        }
      ],
      facts: {
        summary: '面向海外旅行者的本地美食与行程灵感助手，按当下位置与口味偏好快速生成当日用餐与路线建议。',
        capabilities: ['按当下城市与步行距离推荐本地小馆', '一键生成半日/一日行程卡片', '支持离线保存与地图联动'],
        scenarios: ['自由行抵达新城市的第一顿本地餐推荐', '避开游客陷阱的街区步行路线'],
        languages: ['英文主站（landi.app）']
      },
      missingAssetNudge: null,
      messages: [
        {
          id: 'lm1',
          channel: 'media',
          category: 'replies',
          unread: true,
          media: 'Wallpaper* Travel',
          country: '英国',
          time: '今天 08:50',
          email: 'travel@wallpaper.example',
          status: '编辑真人回复',
          summary: '对美食卡片感兴趣，索取测试链接与 2 张城市截图。',
          assetMatch: '素材库已具备：Landi 行程卡片主图',
          original: 'Hi Landi Team,\n\nWe love the clean dining card layout. Could you share a TestFlight or App Store link along with two clean screenshots for our weekend travel apps roundup?\n\nBest,\nClaire',
          pitch: 'Subject: Landi Next — weekend local dining cards for independent travelers'
        },
        {
          id: 'lm2',
          channel: 'media',
          category: 'sent',
          unread: false,
          media: 'Monocle Digital',
          country: '英国',
          time: '昨天 09:34',
          email: 'editorial@monocle.example',
          status: '已发送 · 等待回信',
          summary: '已发出英文首信，等待编辑部反馈。',
          assetMatch: null,
          original: '已发出首信，尚未收到回复。',
          pitch: 'Subject: Landi Next — curated local lunch guides for independent travelers'
        }
      ],
      assets: [
        { id: 'la1', type: 'screenshot', title: 'Landi 行程卡片主图', purpose: '旅行与本地美食推荐主视觉', specs: 'PNG · 2400 × 1500', art: ARTWORKS.landiHero }
      ]
    }
  };
}
