# 隔离桌面验收守卫

本说明唯一拥有操作流程；安全边界见 [入口设计](../../architecture/domore-channel-entry.md)。工具覆盖隔离身份核验、公开入口恢复、精确文本替换和当前业务文档重载。

## 准备和身份

从当前工具公开应用清单与真实运行进程核对 MAH 实例，把消歧候选的原始绝对路径传入 `cua.getApp`。不要猜安装目录或重启宿主。桌面由单一执行者独占。

每轮使用自己的隔离项目、新 state-root、未占用端口和固定 app 源码。通过公开项目入口命令注册或更新专用入口，独立回读 descriptor、入口配置及服务诊断；核对根目录、projectId、端口、实例、源码摘要和 `formalEnabled === false`。旧环境只能作为候选，不继承旧服务、旧数据或通过结论。禁止改应用源码或手工编辑 MAH 运行记录。

独立复现前，由公开项目流程准备并打开已授权的隔离根。使用本轮选定的应用提交的只读运行副本，逐项核对 `src`、`public`、`package.json`、两个入口脚本的字节；运行副本无该 Git 提交时只报告字节一致。以已确认 Node 调用该副本的 `scripts/project-entry.mjs --project-root <隔离根> --state-root <新仓外私有目录> --port <本轮端口>`。入口使用允许的 `npm --prefix components/app run project-entry --` 加同一组三个参数，internal / foreground，固定 `http://127.0.0.1:<端口>/?projectId=<隔离身份>`。每轮从公开 `mah project entry list` 回读，不依赖归档任务的目录或进程。仅路径查找不证明运行时就绪。

把本目录 `isolated-project-guard.js` 的完整声明粘贴进 CUA REPL，或将原文件复制为本轮临时模块、只追加所需函数的 exports 后按公开模块导入接口加载。临时模块保持原函数字节，不能执行未经审查的改写。manifest 包含本轮已核验的 `projectRoot`、`projectId`、数值 `port`，不能从待验证页面构造。允许的根形状为 `/private/tmp/domore-e2e-<本轮标识>/project-a` 或 `project-b`；真实项目身份和 4317 端口独立拒绝。

```js
await selectGuardedIsolatedProject(app, isolatedManifest);
// 独立确认项目后，再执行入口动作。
await openGuardedIsolatedEntry(app, isolatedManifest);
```

每次动作读取完整新 AX，绝不传入或复用编号。工具拒绝或上下文变化后结束当前动作，不自动重试。CUA 自身的上下文变化拒绝仍必需，本守卫不提供跨进程原子性。

## 状态与恢复

正常页面须同时匹配隔离根、唯一入口、URL/端口/projectId、四语标题、完整工作台导航和唯一选中页签。URL 存在但缺业务内容不是加载完成。入口未开、宿主严格空白、精确公开错误面板、正常加载分别判断；未知、Opening、混合内容、重复控件、错误项目或端口零点击、零按键、零输入。

只在已核验隔离项目内使用明确授权的 Workbench 导航退出已开入口，然后独立回读关闭状态，另一次打开。错误恢复只定位唯一宿主渠道容器中的精确公开错误全文和唯一可用 Try Again，不把通用错误按钮当恢复入口。恢复后必须重新完整核验业务身份，才能操作业务控件。

```js
await readGuardedIsolatedEntryState(app, isolatedManifest);
await closeGuardedIsolatedEntry(app, isolatedManifest);
// 单独调用确认退出，再另一次调用打开；不要组成自动恢复循环。
await readGuardedIsolatedEntryClosed(app, isolatedManifest);
await openGuardedIsolatedEntry(app, isolatedManifest);
// 仅当新完整状态已确认为 failed 且服务恢复就绪时：
await retryGuardedIsolatedEntry(app, isolatedManifest);
```

关闭后 AX 内容消失再出现只证明界面变化。真正文档重载或销毁重建必须有独立的公开可观察生命周期证据，并回读同项目已有语言和页签；接口状态刷新、重绘和隐藏显示不等价。没有确切内嵌文档目标证据时禁用菜单 Reload、全局刷新、地址栏或快捷键。业务内的公开重载按钮及独立成功提示用于同会话刷新验证，关闭重开单独验证入口恢复。

受控加载失败只能控制本轮新建业务服务。停止前核对专属 state-root、服务实例、PID、进程启动时刻、源摘要、端口及项目身份；不按端口查杀，不控制旧服务或 MAH。失败页截图不证明下一轮仍相同，每阶段都重读。

本轮失败实验可复现步骤：先关闭入口并独立确认；保存公开入口完整配置，核对并单次停止自有服务，确认连接拒绝；用公开入口更新器仅把准备参数暂改为 `npm --version`，保留入口身份、描述、internal / foreground 及原内容地址。独立确认该准备命令退出成功，单次受保护打开后观察真实页面加载失败，不能以准备失败替代。随后检查配置未被并发修改，恢复完整原参数并公开回读；公开准备器重新启动同一隔离项目的服务并核验身份，再执行一次受保护 Retry。任何未知状态停止，始终恢复本轮原入口配置，不能据此反复试点。


### 显式简写兼容（默认关闭）

安装版有时将入口输出为精确 `toggle button 渠道运营`，不提供 Value。不得补造值或重试读取来等到完整格式。完整 `Description/Value` 格式仍走原检查。仅经独立核验的受信 manifest 可增加 `hostAxCompatibility`：`frontendSha256` 必须为 `1d5bca9da47eb2a39479d1bad3ac8f7bb263eb8d1aa87d02fef048c834682159`（本机真实运行实例及安装包的 `App-9yYVs2mk.js` 已核对）；`verificationRunId` 为本轮唯一标识；`registeredEntries` 为公开 entry list 的完整 entries 数组，必须恰好一个正确的隔离入口。指纹或配置事实不能从待验页面推导，调用方须先独立核对当前运行实例及公开配置，并在配置变化后更新本轮 manifest。

简写的 Project entries 直属子节点只允许一个根匹配的精确业务入口容器，以及可选的一个精确 `container Add Project Entry`。该管理容器的完整子树必须仅为一个直属 `button Add Project Entry`，不允许其它节点、嵌套、未知属性或重复；这是宿主固定管理控件，不算业务注册入口，工具绝不派发它。简写还要求 Open Projects、Desktop Navigation、Project entries 的父节点为同一个精确文本 `container`，该布局节点直属唯一 workspace；宿主存在时也必须直属该布局。业务 HTML 继续与 workspace 同父。按节点对象关系验证，不固定编号；不接受直接 workspace、未知或多层包装、跨布局结构。未臆定布局全部子节点数量。业务入口仍须唯一；三项导航 Evolution、Workbench、Fleet 必须完整唯一，各有直属完整 tab 和显式0/1。closed 要求只有 Workbench 为1且没有宿主或业务文档；loaded 要求三项均为0、唯一同名宿主和原有完整业务身份/导航。简写 blank 拒绝。同名、混合格式、重复、未知、过渡、配置或指纹漂移均停止。结果保留 `entryRawText` 和 `entryValue: null`，`entrySelectionBasis` 明示 `exclusive-host-navigation`；`entrySelected` 是联合证据判定，不代表读取到了缺失的Value。

简写 failed 另需 `controlledFailure`：`verificationRunId` 与兼容声明相同，`originalEntry` 为故障前公开完整入口配置，`preparedEntry` 为仅改准备参数后公开回读的 `npm --version` 故障配置，`faultObservation` 包含同轮 `verificationRunId`、`projectRoot`、`projectId`、`port`、`serviceStopped: true`、`connectionRefused: true` 、被停止服务的非空 `instanceId` 和已核验64位小写十六进制 `sourceDigest`，`phase` 为 `fault` 或 `restored`。fault阶段当前注册配置必须仍等于准备配置；restored阶段须有公开回读的 `restoredEntry` 和 `recoveryObservation`（同轮身份、`ready: true`、`formalEnabled: false`、不同于停止前实例的非空 `instanceId`、与故障观察相同的64位小写十六进制 `sourceDigest`），当前注册配置必须等于恢复后的完整原入口。比较仅排除顶层 `registered_by` 注册归属元数据，其余配置字段全部一致；该元数据允许公开 writer 正常更新。证明必须来自本轮真实准备、实际服务状态与恢复回读，不得用计划声明或历史事实代替。故障分类仍要求当次新鲜AX严格匹配唯一错误面板；Retry还要求 restored 阶段及恢复事实。启用兼容的本轮即使AX切回完整Value格式也保持故障阶段和Retry恢复约束；未启用兼容的严格Value格式保留原失败检查。所有阶段单次派发后独立核验，不自动重试。

## 文本与按键

业务点击使用完整精确描述，目标必须在正确业务子树内唯一。赋值前字段语义名称唯一、明确可编辑、旧值已知且非空，当前焦点编号与完整描述均吻合。使用公开 `setValue` 单次赋值，随后独立回读，要求完整值恰好等于新值；调用成功不代表已确认，也不代表业务保存。焦点缺失、变化、同名字段不同值、重复字段、驱动错误均停止，不追加或自动重试。不可编辑的项目资料不纳入替换验证。

```js
const replacement = await setGuardedIsolatedValue(app, isolatedManifest,
  'text field (settable) 自定义运行时区, Value: Asia/Shanghai', 'Europe/Berlin');
// 保留同一 REPL 的原始回执；不能重建 JSON 或中途重载声明。
await readGuardedIsolatedValue(app, isolatedManifest, replacement);
```

`typeGuardedIsolatedText` 保留原公开输入行为，不声称清空。通用按键仅允许 `Tab`、`Shift+Tab`、`Enter`、`Space` 和四方向键，派发映射保持 `Tab`、`Shift_L+Tab`、`Return`、`space`、`Up/Down/Left/Right`。不加入任意组合快捷键。每次按键和输入前重新检查身份与精确焦点。

完整 AX 的 `Selected:` 尾部摘要只接受已存在树节点的逐字、唯一引用，不能当焦点。未知编号、重复、描述不符、后续新增节点均拒绝。

## 验证与证据

在 Project Git 根目录使用已确认独立 Node 运行：

```sh
node --test docs/verification/isolated-desktop/isolated-project-guard.test.mjs
```

原始历史回放是可选项：`ISOLATED_GUARD_REPLAY_DIR` 提供 `last-b-before-open.ax.txt` 与 `last-incident-final.ax.txt`，`ISOLATED_GUARD_MANIFEST` 提供匹配身份；`ISOLATED_GUARD_STOP_AX` 可提供完整桌面负例。缺失就明确跳过，不检索历史私密日志，不用合成快照冒充历史实测。

分别记录自动化、真实窗口、服务身份与数据库对账。设置写入轮次和只读轮次分开，始终确认正式发送关闭和真实外发为零。持久化证据仅含脱敏事实和可复现步骤，不保留真实项目信息、凭据或业务载荷。记录实际工具版本；公开接口不暴露版本时明确证据缺口，不引用旧版本推定本轮版本。

## 业务文档重载操作

集成产品重载按钮后，调用 `reloadGuardedIsolatedPage(app, manifest, selectedControls)`，其中可选 `selectedControls` 为该轮必须保留的准确已选中筛选控件文本数组。每项必须为 selected 的 tab、radio button 或 pop up button，且在目标业务文档中唯一。该操作从新鲜 AX 推导语言、页签和唯一重载按钮，只点击一次。随后用原对象调用 `readGuardedIsolatedPageReload(app, manifest, receipt)`；独立回读必须包含同语言的浏览器重载成功提示及原页签与所列控件。回执只能确认一次，错误后也不复用。

此确认使用新文档公开的 Navigation Timing 提示，要求派发前没有相同提示。若同一文档已显示重载成功提示，工具拒绝再派发，因为目前公开 AX 无法分辨同一提示来自哪次导航。连续多次重载需另外建立浏览器文档请求证据。本文件通用守卫不支持草稿弹窗操作，遇到弹窗即停止；取消或放弃必须使用另行提供并审查的专用路径并独立留证。本次四文件发布不据此宣告草稿弹窗自动验收通过；产品层已取得的弹窗验证事实见页面重载验证摘要。历史未通过记录保留，新增工具回归通过不代表实机和正式交付完成。
