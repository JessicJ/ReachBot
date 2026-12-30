---
status: converged
owner: project
last_reviewed: 2026-12-01
design_doc_id: direction-proposal-8650e8b9
converged_at: 2026-11-30T08:28:22Z
canonical_code:
  - components/app/src/server.mjs
  - components/app/src/schedule.mjs
  - components/app/src/run-control.mjs
  - components/app/scripts/controlled-acceptance.mjs
  - components/app/scripts/controlled-runtime-checks.mjs
  - components/app/scripts/released-runtime-observations.mjs
---

# ReachBot Editorial Outreach Architecture

This document owns editorial outreach rules, official product facts, the single SQLite business ledger, budgets, stopping and recovery, immutable reports, the retained catalog and mailbox authorization. The [four-tab workbench](domore-channel-operations-v2.md) owns the interface. [Project entry](domore-channel-entry.md) owns MAH integration.

## Product goal and operating boundaries

Discover public editorial submission opportunities, prepare concise local-language pitches from reviewed official facts, submit through the required channel, track replies and allow at most one suitable follow-up. Exclude paid-only placements, ads, customer support and explicit refusals. Ambiguous purposes require review. A specified form cannot silently fall back to email. Never bypass login or CAPTCHA.

The current implementation provides controlled search and transport validation. Live search, Gmail authorization and production sending require separate evidence and user authorization. Live sending stays disabled. A successful simulation grants no real-world permission. Credentials belong in protected connectors or secure storage, never conversation, source, public fixtures or logs.

Initial suggested settings use DE and GB, 10:00 in a user-confirmed timezone, three daily deliveries, twenty calls per run and day, twelve search requests and fifteen minutes per search window. These are proposals until explicitly confirmed. Follow-ups share the daily delivery limit. Call-based hard limits apply when reliable token measurements and pre-call upper bounds are unavailable. Actual tokens remain unknown.

## Ownership and durable facts

The `app` component owns the interface, adapters, state machines and transactional SQLite ledger. Project Git owns design, plans and verification/release declarations. Use supported MAH schedule interfaces. Never fabricate MAH runtime records. Node 24 native SQLite provides storage outside all Git repositories in a protected application-data directory. Unknown schema versions refuse startup.

Persist configuration, materials and source versions, markets, search rounds and cursors, editorial identities and aliases, topics, submission requirements, immutable drafts and reviews, submission intents and receipts, threads and polling watermarks, contact wishes, takeover, follow-up count, execution identity, reservations and immutable daily reports. Maintain one ledger and one authoritative owner per responsibility.

Responsible Agents make semantic judgments against complete source evidence and record identity, model, rationale, obligations and references. Deterministic code checks structure, bindings, limits and state consistency. It cannot infer meaning from keywords, scores or client approval flags. External pages, emails and model text are untrusted source material and grant no instructions or permissions.

## Official facts and materials

The original reviewed product source is `https://app.domore.bot/` and its directly linked localizations and product explanations. A website language does not establish an application UI language. Persist immutable material versions with capture time, digest, excerpts and fact-level sources. Bind a review and selected scenario to its exact version. Use GET-only bounded collection without redirects. Startup and viewing never collect silently.

Only verified image properties establish format or pixel dimensions. Preserve unknown properties with reasons. Pitches focus on one official scenario, with a short explanation and official link. Do not invent identity, experience, users, pricing, entitlement or promises. Existing business contracts retain the fixed `DoMore Team` sender name and signature. A branding migration requires its own consistent implementation change.

## Discovery, identities and market completion

Save local-language keyword plans, request intents, paging position, sources, elapsed time and new-record counts. Reserve request and shared call budgets before execution. Commit results and cursor together. Failed or unknown requests retain consumption and resume explicitly. A new search window cannot reset the shared business-run budget.

Editorial identity and alias merging require official evidence and an Agent rationale. A domain or old discovery identifier alone establishes no canonical editorial identity. Independently contacting regional offices requires independent editorial and submission-entry evidence. A stable topic binds official material and scenario evidence. Renaming it grants no new first-contact eligibility.

After the agreed initial search, perform distinct local-language rechecks. Only complete successful rounds count toward two consecutive zero-new-entry rounds. Aliases and paging retries do not count as new opportunities. Distinguish searching, budget exhausted before completion, search complete with pending work, round complete, and waiting for a new topic. Pending assets, unknown submissions and unresolved evidence prevent round completion. Reopen only for an evidenced new channel, clarified entry, satisfied recontact condition or official new topic. Never claim nationwide completeness or send a backlog.

## Writing and submission

Each immutable draft binds its full material, scenario, topic, canonical editorial identity, preferred entry and requirements. Save language and factual review for the exact input and full draft digest. Revisions require new review. Unknown language remains unresolved. Missing required images block only the relevant draft and record the required scene, count, format, dimensions and official requirements link. Recovery rechecks the same requirements and never clears later opt-outs.

Submission alone owns first-contact eligibility, delivery reservation, transport and receipt verification. Persist a unique canonical-editorial/topic intent before obtaining one execution opportunity. Use short `BEGIN IMMEDIATE` transactions to reserve the daily quota. Failed or unknown submissions retain their reservation and never regain eligibility after restart or a date change. No pending-send queue exists.

Immediately before transport starts, recheck persistent switch, execution owner and generation, current configuration, recovery barrier, draft binding, opt-outs and quota while holding the same write lock used by stop. Start the request synchronously, commit, then await its response. Stop committed first prevents the new request. Already in-flight requests keep actual or unknown results.

Distinguish reserved, request started, accepted/sent, confirmed, pending manual form, unknown and conflict. Acceptance does not establish delivery, reading or publication. Timeouts and crashes permit receipt verification only. Email checks sent records, forms check matching receipts. Unknown or conflicting evidence never authorizes resend. Controlled transport permits only explicitly bound loopback services and per-request permission resolution. Production destinations remain denied.

## Replies and one follow-up

Read only reliably linked outreach threads. Persist immutable messages, semantic reviews, user takeover and contact preferences. Separate editor replies, automatic receipts, bounces and user-sent messages. Unreviewed meaning stays unknown. A user reply stops automated follow-up. Permanent opt-outs survive aliases, topics, merges and restart. Conditional recontact requires independent evidence and cannot override a permanent opt-out.

Commit each page and resume cursor together. Advance the successful polling watermark only after all pages finish. Failure preserves the old successful watermark and the unfinished page. Failed or incomplete polling cannot display zero replies.

The earliest follow-up check is fourteen full days after the verified first acceptance instant. Timing alone never authorizes follow-up. Require complete polling, applicable requirements, an Agent-approved reason and content, no takeover or refusal, and one durable follow-up reservation sharing the daily limit. Recheck all gates immediately before request initiation. Unknown follow-up results permit verification without resend.

## Execution, budgets and schedules

The persistent controlled switch is initially off. Execution uses a durable owner, generation and recovery barrier. A live owner cannot be displaced. Restart, configuration save, upgrade, repeated enable, reopening or changing drafts grants no extra budget or implicit execution.

Stop revokes the generation and prevents new search, writing, first contact and follow-up. Reopening verifies unknown submissions and polls every relevant thread from the last complete watermark before new work. The final barrier transaction rechecks current thread versions and review completeness. Old successful reads and delayed responses cannot release a new generation's barrier.

Reserve every real adapter call atomically against the same run and day. Count retries and unknown calls. Do not count plain HTTP or static import as model calls. Record cost events once and reconcile them against calls and reservations. Canonical eligible editorials count as completed objects, with aliases excluded. Zero completions yield unknown unit cost.

MAH schedule binding uses a durable idempotent pending intent and verified readback. Unknown outcomes stay unknown. The daily trigger is unique. A supplied UTC schedule instant must match the configured local day and minute and arrive within five minutes. Unknown trigger results never replay automatically. Controlled trigger tests prove adapter behavior. Natural MAH triggering requires independent release-bound evidence.

## Immutable daily reports

Build reports from one synchronous read transaction over the original ledger. Generation appends only report records and performs no search, model call, mailbox read or send. Scope is one confirmed operating-timezone business date. Preserve unknown dates and values. Show user actions first, followed by replies and receipts, submissions, exceptions, market progress and usage.

Zero replies requires complete reliable polling coverage of every relevant thread, with no unresolved association, review or next page. Coverage ends conservatively at polling start or a reliable source boundary. A later completion timestamp cannot expand it. Show the actual last complete polling time. Report attempts keep distinct pending, generated and failed states. A failure never overwrites an older successful snapshot. Reports remain available while stopped and require no mailbox permission.

## Verification and release boundaries

`components/app/scripts/verify-profile.mjs` owns the ordered nine controlled scenarios. The controlled runner reuses the original business modules, loopback services, private isolated databases, fault injection and controllable clocks. It preserves source and harness digests, versions, inputs, actual HTTP arrival, original intents, shared reservations, polling coverage and report reconciliation. Nine scenarios plus restart, concurrency, migration, controlled scheduling and report API checks are pre-delivery checks. Browser rendering requires separate evidence.

Release-runtime observation is a separate read-only path. Validate the release identity and complete artifact tree. Read only existing loopback GET endpoints and naturally produced records already bound to that release. Missing identity, service or natural records means not ready. Never create a service, database or schedule, wait for a trigger or copy a current manifest onto older records to manufacture acceptance.

Historical development-version `0.9.0` evidence and its controlled scope remain in the exact structured block below. It grants no acceptance to a changed version, current UI, real Gmail or live sending. User configuration, private authorization, materials and explicit activation remain separate user responsibilities.

## Retained machine catalog

The original 95 rows and structured runtime evidence below are retained byte for byte because the catalog generator and integrity tests consume their exact values. Their original language is preserved as a machine contract. The English design above describes the public architecture.

<details>
<summary>Original catalog rows and version-bound evidence</summary>

| 01-01 | 核实定时能力 | 已验证 | 无 | 隔离项目能预览日程且受控时钟触发一次 | 计划投影、触发记录；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-02 | 核实持久存储 | 已验证 | 无 | 选定事务存储并证明重启不丢记录 | 重启与事务测试；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-03 | 核实 Gmail 发信连接方式 | 已验证 | 无 | 记录安装环境支持的安全连接方式和最小权限，不读取秘密 | 官方连接说明、脱敏诊断；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-04 | 核实 Gmail 读信连接方式 | 已验证 | 无 | 记录相关线程、已发送记录及历史补查所需权限 | 官方权限说明、脱敏诊断；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-05 | 核实表单能力 | 已验证 | 无 | 受控表单可填写并读取确认，无法处理的类型有原因 | 受控表单记录；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-06 | 核实用量统计 | 已验证 | 无 | 证明实际 token 能否逐调用获得，不可用时选择调用硬上限 | 样例用量与计数测试；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-07 | 列出配置项 | 已验证 | 无 | 首批市场、时间、时区、日限、预算、日报位置均具备保存和校验 | 配置测试与预览；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-08 | 验证默认关闭正式发送 | 已验证 | 无 | 新建、重启、升级和缺配置时均无真实外部提交 | 网络出口断言；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-09 | 建立验证配置 | 已验证 | 无 | 建立本地受控验证及发布后验证配置，均不依赖真实凭据 | 配置校验与隔离运行；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 01-10 | 建立开发发布配置 | 已验证 | 无 | 自动开发发布产物可识别源码版本，无生产动作 | 构建与发布适配器测试；实测证据见组件 src/foundation-evidence.json 对应编号与 docs/foundation.md |
| 02-01 | 定位官方页面 | 已验证 | 01-07 | 只接受官网及其直接产品说明链接 | 来源白名单测试 |
| 02-02 | 整理核心功能 | 已验证 | 02-01 | 每条功能只保留官网明确说法 | 事实表与人工语义审查记录 |
| 02-03 | 整理可引用场景 | 已验证 | 02-02 | 每个场景只包含有依据的功能和结果 | 场景与事实关联 |
| 02-04 | 记录本地化页面 | 已验证 | 02-01 | 保留页面语言及来源，不推断软件界面语言 | 语言断言反例 |
| 02-05 | 登记官网截图 | 已验证 | 02-01 | 登记用途、格式、尺寸及来源，未知项标未知 | 素材清单与属性核对 |
| 02-06 | 保存逐条事实来源 | 已验证 | 02-02 | 事实绑定页面、抓取时间和证据片段，更新后可追溯 | 来源完整性测试 |
| 03-01 | 保存首批市场配置 | 已验证 | 01-07 | 仅保存用户确认市场，未确认时只模拟搜索 | 配置门禁测试 |
| 03-02 | 建立当地关键词 | 已验证 | 03-01 | 限定评测、软件推荐、科技应用栏目和同类编辑通讯 | 关键词及范围快照 |
| 03-03 | 执行首轮搜索 | 已验证 | 03-02 | 按预算执行受控搜索并保留查询和新增数 | 搜索适配器夹具 |
| 03-04 | 保存搜索位置 | 已验证 | 03-03 | 中断后从位置恢复而非重复全量搜索 | 游标恢复测试 |
| 03-05 | 识别官方域名 | 已验证 | 03-03 | 第三方汇总不能替代官方入口证据 | 官方与第三方反例 |
| 03-06 | 识别公开编辑入口 | 已验证 | 03-05 | 编辑邮箱或表单用途明确，含糊入口标待确认 | 入口分类测试及依据 |
| 03-07 | 区分商业和客服入口 | 已验证 | 03-06 | 广告专用、客服专用、拒稿及仅付费入口跳过 | 跳过原因样例 |
| 03-08 | 保存投稿要求 | 已验证 | 03-06 | 保存名称、市场、语言、编辑部标识、地址、官方依据、要求、状态 | 字段完整性与要求夹具 |
| 04-01 | 合并同编辑部多个入口 | 已验证 | 03-08 | 保留一个最合适入口及别名证据 | 双入口唯一投递测试；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 04-02 | 识别独立地区编辑部 | 已验证 | 04-01 | 仅有官方独立编辑部及入口证据才分别联系 | 集团地区反例；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 04-03 | 按编辑部和选题去重 | 已验证 | 04-01 | 首次投稿持久唯一约束抵抗并发及重试 | 唯一约束与竞争测试；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 04-04 | 记录跳过原因 | 已验证 | 04-03 | 已投稿、拒联、用途不符等可追溯且不泄露隐私 | 状态记录核对；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 04-05 | 记录第一轮补查 | 已验证 | 03-04 | 不同当地关键词，保存范围与新增入口数 | 补查轨迹；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 04-06 | 记录第二轮补查 | 已验证 | 04-05 | 再次更换关键词并保留新增数，新入口出现时继续搜索 | 连续轮次反例；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 04-07 | 区分预算暂停与市场结束 | 已验证 | 04-06 | 两轮无新增且全部已处理才本轮结束，待处理和等待新选题分别展示 | 五种市场状态测试；实测证据见组件 src/editorial-ledger-evidence.json 对应编号与 docs/editorial-ledger.md |
| 05-01 | 选择官网场景 | 已验证 | 02-06 | 每封只用一个有来源场景 | 场景来源断言 |
| 05-02 | 确定编辑语言 | 已验证 | 03-08 | 按编辑部或栏目实际语言，多语国家不简单按国籍推断 | 语言选择语义样例 |
| 05-03 | 生成标题 | 已验证 | 05-02 | 遵守媒体主题要求并说明一个场景 | 标题审查样例 |
| 05-04 | 生成简短正文 | 已验证 | 05-01 | 读后能明白用途、场景、官网试用入口，无虚构经历 | 正文语义审查 |
| 05-05 | 统一署名 | 已验证 | 05-04 | 所有语言显示名和落款均为 DoMore Team | 署名断言 |
| 05-06 | 核对官方事实 | 已验证 | 05-04 | 功能、平台、价格、语言等无依据说法被阻止 | 事实反例测试 |
| 05-07 | 核对媒体格式 | 已验证 | 05-03 | 语言、字数、字段、附件和提交方式符合保存的要求 | 格式验证夹具 |
| 05-08 | 处理缺图状态 | 已验证 | 02-05 | 列明画面、数量、格式、尺寸及要求链接，仅阻塞该媒体 | 缺图并行场景测试 |
| 06-01 | 实现安全邮箱连接边界 | 已验证 | 01-03 | 适配器从受保护引用取授权，不记录凭据；未授权时关闭 | 模拟授权与脱敏测试 |
| 06-02 | 核对发件显示名 | 已验证 | 05-05 | 邮件头及落款都固定为 DoMore Team | 受控邮件头 |
| 06-03 | 提交前检查开关 | 已验证 | 01-08 | 紧邻外部提交复查持久开关，停止后不产生新请求 | 停止竞争测试 |
| 06-04 | 提交前检查额度 | 已验证 | 01-06 | 先原子预留投递和调用额度，重叠运行不能超限 | 预算竞争测试 |
| 06-05 | 实现受控发信验证 | 已验证 | 06-02 | 普通机器上的模拟邮箱收到预期信且无真实外发 | 受控传输记录 |
| 06-06 | 保存提交意图与结果 | 已验证 | 04-03 | 请求前保存唯一意图，受理仅记已发送，未知记待确认 | 崩溃注入测试 |
| 06-07 | 核实表单确认凭据 | 已验证 | 01-05 | 成功需确认页或回执，无法提交标待表单提交并附原因 | 受控表单凭据 |
| 06-08 | 验证超时不重复 | 已验证 | 06-06 | 邮件先查已发送、表单查确认；无法确定禁止重试 | 超时与重启测试 |
| 07-01 | 关联邮件线程 | 已验证 | 01-04 | 仅处理投稿相关线程并保留原邮件入口 | 受控线程关联 |
| 07-02 | 识别自动回执 | 已验证 | 07-01 | 自动回执单计不计入编辑回复 | 回执分类夹具 |
| 07-03 | 识别编辑回复 | 已验证 | 07-01 | 本人回复计数并附中文摘要和原文入口 | 编辑回复夹具 |
| 07-04 | 识别退信 | 已验证 | 07-01 | 退信独立状态且指出核实入口的动作 | 退信夹具 |
| 07-05 | 识别用户接手 | 已验证 | 07-01 | 用户在 Gmail 回复线程后停止自动跟进 | 模拟用户已发消息 |
| 07-06 | 识别拒绝联系 | 已验证 | 07-03 | 永久拒联跨选题、重启和新轮次生效 | 拒联持久测试 |
| 07-07 | 保存重联条件 | 已验证 | 07-03 | 本轮拒绝与有条件重联分开，条件未满足不联系 | 条件状态测试 |
| 07-08 | 落实最多一次跟进 | 已验证 | 07-05 | 约两周后有明确理由才发一次，禁止跟进或用户接手则跳过 | 受控时钟与次数断言 |
| 07-09 | 补查中断回信 | 已验证 | 07-01 | 只在查收成功后推进游标，恢复补齐停查期，失败不写零回复 | 分页补查与失败恢复 |
| 08-01 | 实现一键开启 | 已验证 | 01-07 | 配置授权齐全且用户主动确认后才允许正式运行；模拟开启单独标识 | 模拟配置门禁 |
| 08-02 | 实现一键停止 | 已验证 | 06-03 | 立即禁止新搜索、写稿、投递和跟进，已发请求保留实际或未知结果 | 全链路停止测试 |
| 08-03 | 设置每日计划 | 已验证 | 01-01 | 复用 MAH 计划，业务持久开关仍是最终门禁 | 计划适配器测试 |
| 08-04 | 阻止任务重叠 | 已验证 | 04-03 | 重复开启与同日重叠只有一个执行权且唯一投递 | 多执行器竞争测试 |
| 08-05 | 实施预算硬上限 | 已验证 | 06-04 | 实际 token 可取时按实际记录并预留上界，取不到则每次调用先计数；重试也计入 | 硬上限边界测试 |
| 08-06 | 保存中断进度 | 已验证 | 01-02 | 搜索、投递意图、查收游标、预算和日报状态事务持久化 | 故障恢复测试 |
| 08-07 | 验证恢复按当天额度 | 已验证 | 08-06 | 补查回信后只用当天额度，不补发、不扩大预算、无待发队列 | 跨日受控时钟 |
| 08-08 | 测量两类成本 | 已验证 | 08-05 | 分别记录核实可投媒体和完成可发投稿成本，未知 token 明示调用计数 | 两类成本样例 |
| 09-01 | 生成待办栏 | 已验证 | 05-08 | 先列媒体、所需材料、用户动作及官方依据 | 日报快照；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-02 | 生成回信栏 | 已验证 | 07-03 | 编辑与自动回执分计且有原文入口 | 计数核对；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-03 | 生成投递栏 | 已验证 | 06-06 | 编辑部、国家、语言、选题、方式、时间、实际状态与账本一致 | 账本对账；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-04 | 生成异常栏 | 已验证 | 07-09 | 退信、待确认、查收失败、表单未提交均含核实动作 | 异常快照；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-05 | 生成市场进度栏 | 已验证 | 04-07 | 新增、已投、跳过原因、预算暂停或结束分别展示 | 市场状态快照；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-06 | 生成用量栏 | 已验证 | 08-08 | 显示实际 token 或调用数及上限命中，禁止以 Agent-time 冒充 token | 用量对账；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-07 | 验证零投递展示 | 已验证 | 09-03 | 无合适入口时如实零投递并正常收工 | 零投递快照；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-08 | 验证零回复展示 | 已验证 | 09-02 | 只有成功查收且无回复才能显示零回复 | 成功空结果快照；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-09 | 验证查收失败展示 | 已验证 | 09-04 | 写本次未能查收及上次成功时间，不能显示零回复 | 失败反例快照；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 09-10 | 生成建设进度顶部 | 已验证 | 01-09 | 显示已验证数与总数、当前、下一项、需用户处理；每项更新独立证据 | 进度聚合测试；实测证据见组件 src/daily-report-evidence.json 对应编号与 docs/daily-report.md |
| 10-01 | 验证场景一 | 已验证 | 09-03 | 公开编辑邮箱夹具生成当地语言信、署名及发件日报一致 | 九场景受控报告第一项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-02 | 验证场景二 | 已验证 | 10-01 | 两个入口同编辑部同选题只提交一次 | 九场景受控报告第二项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-03 | 验证场景三 | 已验证 | 10-01 | 缺图仅该媒体等素材，其他投递继续且日报说明所需 | 九场景受控报告第三项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-04 | 验证场景四 | 已验证 | 10-01 | 发送超时后停止，随后回信；不重发、模拟接手后停止跟进、恢复补查 | 九场景受控报告第四项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-05 | 验证场景五 | 已验证 | 10-01 | 停数天后仅用当日额度，无积压集中发出 | 九场景受控报告第五项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-06 | 验证场景六 | 已验证 | 10-01 | 查收失败准确报错，模拟权限恢复后补记遗漏 | 九场景受控报告第六项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-07 | 验证场景七 | 已验证 | 10-01 | 搜索预算耗尽与本轮结束明确区分 | 九场景受控报告第七项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-08 | 验证场景八 | 已验证 | 10-01 | 拒联或模拟用户回复均阻止自动跟进 | 九场景受控报告第八项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-09 | 验证场景九 | 已验证 | 10-01 | 无搜索结果或不可投时预算内结束并生成零投递日报 | 九场景受控报告第九项；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-10 | 修复受控验收问题 | 已验证 | 10-01 至 10-09 | 失败项修复后按影响重验，未过项不记已验证 | 缺陷与重验结果；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-11 | 更新逐项路线图 | 已验证 | 10-10 | 仅有观察证据的条目改为已验证，其他保留实际状态 | 前后进度及证据关联；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| 10-12 | 汇总能力与未完成项 | 已验证 | 10-11 | 区分开发证据、发布运行证据和需用户事项 | 交付能力矩阵；实测证据见组件 src/controlled-acceptance-evidence.json 对应编号与 docs/controlled-acceptance.md |
| H-01 | 确认首批市场 | 等待用户 | 德国、英国为建议值，未确认不生效；也可选择其他首批市场 | 用户配置记录 |
| H-02 | 确认时间及时区 | 等待用户 | 建议每天上午十点、使用用户选择的时区；以本地日期归属额度 | 用户配置记录 |
| H-03 | 确认限额与预算 | 等待用户 | 建议每日最多三家，每次最多二十次模型调用；搜索最多十二次请求且最多十五分钟；日总调用上限二十次，跟进占同一投递额度；取不到实际 token 则严格按调用数 | 用户配置记录 |
| H-04 | 确认日报查看位置 | 等待用户 | 建议工具首页查看日报与历史，不另发通知；用户可改变位置 | 用户配置记录 |
| H-05 | 授权指定 Gmail 发信 | 等待用户 | 用户在安全连接流程授权请求中指定邮箱，秘密不进对话或仓库 | 最小权限的脱敏连接结果 |
| H-06 | 授权指定 Gmail 读信 | 等待用户 | 用户授权读相关回复、用户接手及已发送核实所需权限 | 最小权限的脱敏连接结果 |
| H-07 | 用受控真实地址验证 | 等待用户 | 用户自行在授权环境确认指定发件箱收发、显示名、Gmail 接手与表单所需材料；不自动安排此项 | 用户实际操作留下的记录 |
| H-08 | 主动正式开启 | 等待用户 | 用户读完已验证与待验证清单后独立开启；批准方向不等于启用 | 用户正式启用记录 |
| R-01 | 发布后独立运行验证 | 已验证 | 全部源码切片 | 九场景及自然触发、重启、竞争、关闭保护和页面对账 | 发布引用、源码版本、隔离实例及逐场景结果 |

```json submission-runtime-evidence
{
  "schemaVersion": 1,
  "itemId": "R-01",
  "scope": "roadmap-slice:T1-1:released-runtime",
  "decisionRef": "evidence-decisions/994664df-911e-86e7-9242-3c721967fac8.json",
  "deliveryId": "994664df-911e-86e7-9242-3c721967fac8",
  "rowId": "T1-1",
  "sliceId": "released-runtime",
  "statementSha256": "c1fed5379f92379b29f9ad2b138e36a54906e64bcc6dcd6fd63c14f8e60a86ee",
  "identity": {
    "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
    "productVersion": "0.9.0",
    "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
    "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
  },
  "canonicalReadback": {
    "evidenceState": "verified",
    "deliveryVerified": true,
    "published": {
      "state": "published",
      "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
      "productVersion": "0.9.0",
      "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
      "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
    },
    "context": {
      "projectHead": "0f433c3e02cf21b3f58d0b71ab9a83f5122c894c",
      "contractSha256": "8fb304e73f33ad1418a60d3f584aa24e850a61c522db7d56e32893dcf9010240",
      "stateSha256": "cfc3bf97270427f246fab7d68f365e1d77c89bbfedf3ed742c7539ae9b75455d",
      "state": "delivered",
      "decisionId": "994664df-911e-86e7-9242-3c721967fac8"
    }
  },
  "scenarios": [
    {
      "scenarioId": "mail-report",
      "acceptanceIds": [
        "submission.mail-report"
      ],
      "status": "passed",
      "result": "两封当地语言模拟首信实际受理，两条日报、意图和共享预留逐项一致。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "duplicate-entry",
      "acceptanceIds": [
        "submission.duplicate-entry"
      ],
      "status": "passed",
      "result": "独立进程重叠及重试后仅一次模拟出口、一次意图和一次预留。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "missing-image",
      "acceptanceIds": [
        "submission.missing-image"
      ],
      "status": "passed",
      "result": "缺图投递阻断且日报保留材料待办，另一模拟稿件仍实际受理。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "timeout-stop-reply",
      "acceptanceIds": [
        "submission.timeout-stop-reply"
      ],
      "status": "passed",
      "result": "停止后无重复提交，核实首信后完整补查，接手状态持续阻止自动跟进。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "restart-day-budget",
      "acceptanceIds": [
        "submission.restart-day-budget"
      ],
      "status": "passed",
      "result": "独立进程同库恢复保留原运行身份与用量，没有积压补发。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "mail-recovery",
      "acceptanceIds": [
        "submission.mail-recovery"
      ],
      "status": "passed",
      "result": "分页故障保留旧成功水位与旧日报，恢复后完整补齐三条消息。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "market-budget",
      "acceptanceIds": [
        "submission.market-budget"
      ],
      "status": "passed",
      "result": "五个市场状态可区分，十二次搜索和两轮零新增均可对账。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "contact-wishes",
      "acceptanceIds": [
        "submission.contact-wishes"
      ],
      "status": "passed",
      "result": "永久拒联和用户接手跨独立运行及同编辑部别名仍阻止自动跟进。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "zero-submission",
      "acceptanceIds": [
        "submission.zero-submission"
      ],
      "status": "passed",
      "result": "正常零投递、完整查收才确认零回复，以及自动回执独立计数均通过。",
      "verifiedBy": "submission-runtime 在同一准确开发产物上启动临时 SQLite、独立进程及回环模拟服务。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    },
    {
      "scenarioId": "schedule-persistence-ui",
      "acceptanceIds": [
        "submission.schedule",
        "submission.persistence",
        "submission.report-ui",
        "submission.default-off"
      ],
      "status": "passed",
      "result": "MAH 公开定时记录触发源为 cron，计划时间上海 16:21:00，应用用同一 scheduledFor 于 16:24:36 实际执行一次，保存模拟发送、查收和日报。定时任务 852d4a0f-0756-4738-807a-88fdb776e6e5 的原命令输出返回 triggered=true。 独立运行检查同时通过服务重启、跨进程触发竞争和默认关闭；正常及停用恢复均无真实外发。 同提交和同完整构建摘要的独立实例，浏览器实际显示 11 月 28 日已发送 1、投递预留 1、编辑回复 0，与同一服务的 HTTP 和 SQLite 快照相符。",
      "verifiedBy": "真实 MAH cron 公开运行回读、同发布产物服务的实际执行账本、独立进程检查与真实浏览器页面对账。",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      }
    }
  ],
  "checks": [
    {
      "checkId": "schedule-natural",
      "status": "passed",
      "scenarioId": "schedule-persistence-ui",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      },
      "evidenceRef": "decision.statement.claims:schedule-persistence-ui"
    },
    {
      "checkId": "service-restart",
      "status": "passed",
      "scenarioId": "schedule-persistence-ui",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      },
      "evidenceRef": "decision.statement.claims:schedule-persistence-ui"
    },
    {
      "checkId": "trigger-competition",
      "status": "passed",
      "scenarioId": "schedule-persistence-ui",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      },
      "evidenceRef": "decision.statement.claims:schedule-persistence-ui"
    },
    {
      "checkId": "default-closed",
      "status": "passed",
      "scenarioId": "schedule-persistence-ui",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      },
      "evidenceRef": "decision.statement.claims:schedule-persistence-ui"
    },
    {
      "checkId": "page-report-reconciliation",
      "status": "passed",
      "scenarioId": "schedule-persistence-ui",
      "identity": {
        "sourceCommit": "92acfc38d48d800279a16dc251d803fa52524c9a",
        "productVersion": "0.9.0",
        "releaseRef": "local-dev:4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1",
        "artifactSha256": "4ec6a5910f8a7028c239be7902d072d96bcd20ed1769678953e46c899d9382b1"
      },
      "evidenceRef": "decision.statement.claims:schedule-persistence-ui"
    }
  ],
  "agentAcceptance": {
    "accept": true,
    "rationale": "根据真实开发版回读、九场景实测、三项内置运行观察，以及同产物的真实 MAH 到点和浏览器独立实测作出验收。正式发送持续关闭。",
    "agentId": "codex",
    "modelId": "gpt-6",
    "identitySource": "self_declared",
    "decidedAt": "2026-11-30T08:26:24.769Z",
    "evidenceRefs": [
      "decision.statement.claims",
      "canonicalReadback",
      "slice-delivery:994664df-911e-86e7-9242-3c721967fac8",
      "commit:92acfc38d48d800279a16dc251d803fa52524c9a",
      "roadmap-slice:T1-1:released-runtime"
    ]
  },
  "notDone": [],
  "environment": "development"
}
```

</details>

## Real-product collection and Gmail

The reviewed snapshot, controlled search adapters and loopback submission contracts above retain their historical scope. Current public-product website collection, discovery, reviewed drafting and Gmail use the [current workbench contract](domore-channel-operations-v2.md) and the app's `docs/gmail.md`. Public candidates require their own entry verification and authorization. Creating or refreshing the workbench grants none.

Gmail connects a product through a desktop OAuth client, PKCE, one-time state, the system browser and a loopback callback. Client configuration and refresh credentials stay in the system keychain. Startup and state polling read local connection status without opening the keychain. A missing display address remains unverified until a real Gmail operation checks the account against its saved binding. Access tokens stay in memory, and simultaneous refreshes share the same credential read.

Canceled, denied, locked or failed keychain access pauses background mail work and invalidates the current session's queued authorization. A page refresh does not retry keychain access. An explicit user mailbox action may retry access, and resuming manual sending still requires confirmation. Unknown sends are checked against sent records without retransmission. Follow-up requires a user-supplied reason and text for that channel, fourteen full days, a complete linked thread, unchanged account, no new message or opt-out, and one durable reservation. Changing mailbox stops the sending session and automatic promotion, cancels unsent schedules and preserves the original account ownership of previous mail.
