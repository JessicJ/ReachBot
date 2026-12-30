import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('./isolated-project-guard.js', import.meta.url), 'utf8');
const context = vm.createContext({ URL });
vm.runInContext(source, context);
const { inspectIsolatedProjectSnapshot: inspect, guardedIsolatedEntryClick: click } = context;
const isolated = `Window: "MAH", App: MAH.
0 standard window MAH, Secondary Actions: Raise
	1 container MAH
		3 HTML content MAH, URL: mah-app://workbench/index.html
			5 tab group Open Projects
				12 container /Users/example/real-project
					13 tab (settable, integer) domore-email, Value: 0
				14 container /private/tmp/domore-e2e-test_fixture/project-a
					15 tab (settable, integer) 渠道隔离验收甲, Value: 0
				16 container /private/tmp/domore-e2e-test_fixture/project-b 18696 lines 76 files 11 folders 6 rules
					17 tab (selected) 渠道隔离验收乙, Value: 1
			20 tab group Desktop Navigation
				21 container Workbench: In Progress (0)
					22 tab (selected) Description: Workbench: In Progress (0), Value: 1
			27 container Project entries
				28 container 渠道运营 隔离开发版本的渠道运营验收
					29 toggle button Description: 渠道运营, Value: 0
			35 HTML content MAH Evolution, URL: mah-app://workbench/hosted-evolution.html
`;
const real = isolated
  .replace('tab (settable, integer) domore-email, Value: 0', 'tab (selected) domore-email, Value: 1')
  .replace('tab (selected) 渠道隔离验收乙, Value: 1', 'tab (settable, integer) 渠道隔离验收乙, Value: 0')
  .replace('渠道运营 隔离开发版本的渠道运营验收', '渠道运营 在主窗口查看当前项目的渠道运营工作台。');
const manifest = { projectRoot: '/private/tmp/domore-e2e-test_fixture/project-b', projectId: '50b1ed82-7dab-47ec-901e-2a15a35c3cab', port: 18432 };
function rejects(text, code, expected = manifest) { assert.throws(() => inspect(text, expected), new RegExp('ISOLATION_GUARD_' + code)); }
test('replays isolated snapshot and derives entry index', () => { assert.equal(inspect(isolated, manifest).entryIndex, 29); });
test('same entry index in real project is rejected', () => rejects(real, 'SELECTED_ROOT'));
test('statistics suffix from AX is accepted', () => { assert.equal(inspect(isolated, manifest).projectId, manifest.projectId); });
test('real root, project id and port are independently rejected', () => {
  rejects(isolated, 'ROOT', { ...manifest, projectRoot: '/Users/example/Documents/MAH Projects/ReachBot' });
  rejects(isolated, 'PROJECT_ID', { ...manifest, projectId: '6376d0b1-dbf0-433c-9613-7b03efdf2e52' });
  rejects(isolated, 'PORT', { ...manifest, port: 4317 });
});
test('similar path and non-statistics suffix are rejected', () => {
  rejects(isolated.replace('project-b 18696', 'project-b-other 18696'), 'SELECTED_ROOT');
  rejects(isolated.replace('18696 lines 76 files 11 folders 6 rules', 'unverified'), 'SELECTED_ROOT');
});
test('ambiguous selection and duplicate index are rejected', () => {
  rejects(isolated.replace('tab (settable, integer) domore-email, Value: 0', 'tab (selected) domore-email, Value: 1'), 'SELECTED_PROJECT');
  rejects(isolated + '\n29 toggle button Description: 渠道运营, Value: 0', 'DUPLICATE_INDEX');
});
test('wrong entry or window is rejected', () => {
  rejects(isolated.replace('渠道运营 隔离开发版本的渠道运营验收', '渠道运营 在主窗口查看当前项目的渠道运营工作台。'), 'ISOLATED_ENTRY');
  rejects(isolated.replace('Window: "MAH"', 'Window: "Other"'), 'WINDOW');
});
// Build a fresh, unique node id because saved AX includes trailing menu ids.
const opened = isolated
  .replace('toggle button Description: 渠道运营, Value: 0', 'toggle button Description: 渠道运营, Value: 1')
  .replace('tab (selected) Description: Workbench: In Progress (0), Value: 1', 'tab (settable, integer) Description: Workbench: In Progress (0), Value: 0')
  .replace('\t\t\t35 HTML content MAH Evolution, URL: mah-app://workbench/hosted-evolution.html', '\t\t\t36 container 渠道运营');
const page = url => opened + '\n\t\t10000 HTML content 当前项目 · 渠道运营工作台, URL: ' + url + `
            10010 tab group 工作台导航
                10011 tab (selected) 收件与待办, Value: 1
                10012 tab (settable, integer) 分发任务, Value: 0
                10013 tab (settable, integer) 产品与素材, Value: 0
                10014 tab (settable, integer) 设置, Value: 0`;
const pageUrl = '127.0.0.1:18432/?projectId=' + manifest.projectId + '#inbox';
test('existing expected content is accepted and cross-project content is refused', () => {
  assert.equal(inspect(page('127.0.0.1:18432/?projectId=' + manifest.projectId + '#inbox'), manifest).contentLoaded, true);
  rejects(page('127.0.0.1:4317/?projectId=6376d0b1-dbf0-433c-9613-7b03efdf2e52#inbox'), 'CONTENT_IDENTITY');
  rejects(page('http://127.0.0.1:18432/?projectId=' + manifest.projectId + '&projectId=x'), 'CONTENT_IDENTITY');
  rejects(page('https://example.com/'), 'CONTENT_IDENTITY');
});
test('wrapper obtains a fresh snapshot for every click and stops at changed selection', async () => {
  let reads = 0;
  const clicked = [];
  const read = async () => ++reads === 1 ? isolated : real;
  await click(read, async index => { clicked.push(index); }, manifest);
  await assert.rejects(click(read, async index => { clicked.push(index); }, manifest), /SELECTED_ROOT/);
  assert.deepEqual(clicked, [29]);
  assert.equal(reads, 2);
});
test('failed gate dispatches no click and does not retry', async () => {
  let reads = 0;
  let clicks = 0;
  await assert.rejects(click(async () => { reads++; return real; }, async () => { clicks++; }, manifest), /SELECTED_ROOT/);
  assert.equal(reads, 1);
  assert.equal(clicks, 0);
});
test('already open entry is refused instead of toggled closed', async () => {
  await assert.rejects(click(async () => opened, async () => assert.fail('clicked'), manifest), /ENTRY_ALREADY_OPEN/);
});
test('credentials and uppercase real identity are refused', () => {
  rejects(page('http://user:password@127.0.0.1:18432/?projectId=' + manifest.projectId), 'CONTENT_IDENTITY');
  rejects(isolated, 'PROJECT_ID', { ...manifest, projectId: '6376D0B1-DBF0-433C-9613-7B03EFDF2E52' });
});
const business = page(pageUrl) + '\n\t\t\t10001 button 保存\nThe focused UI element is 10001 button 保存';
test('business click resolves unique control within expected inner page', async () => {
  let clicked;
  const app = { getAXState: async options => { assert.deepEqual(JSON.parse(JSON.stringify(options)), { disableDiffing: true, emit: false }); return business; }, click: async index => { clicked = index; } };
  await context.clickGuardedIsolatedControl(app, manifest, 'button 保存');
  assert.equal(clicked, 10001);
  app.getAXState = async () => business + '\n\t\t\t10002 button 保存';
  await assert.rejects(context.clickGuardedIsolatedControl(app, manifest, 'button 保存'), /UNIQUE_BUSINESS_CONTROL/);
});
test('business keys require current focused inner control and supported single key', async () => {
  const keys = [];
  const app = { getAXState: async () => business, pressKey: async key => { keys.push(key); } };
  await context.pressGuardedIsolatedKey(app, manifest, 'button 保存', 'Tab');
  app.getAXState = async () => business.replace('The focused UI element is 10001 button 保存', 'The focused UI element is 13 tab (selected) domore-email, Value: 1');
  await assert.rejects(context.pressGuardedIsolatedKey(app, manifest, 'button 保存', 'Enter'), /BUSINESS_FOCUS/);
  await assert.rejects(context.pressGuardedIsolatedKey(app, manifest, 'button 保存', 'Cmd+W'), /KEY/);
  assert.deepEqual(keys, ['Tab']);
});
test('safe project switch only clicks the isolated tab and requires separate successful readback', async () => {
  const reads = [real, isolated];
  const indices = [];
  await context.selectGuardedIsolatedProject({ getAXState: async () => reads.shift(), click: async index => { indices.push(index); } }, manifest);
  assert.deepEqual(indices, [17]);
  await assert.rejects(context.selectGuardedIsolatedProject({ getAXState: async () => real, click: async () => {} }, manifest), /SELECTED_ROOT/);
});

test('optional saved incident replay', { skip: !process.env.ISOLATED_GUARD_REPLAY_DIR || !process.env.ISOLATED_GUARD_MANIFEST }, () => {
  const folder = process.env.ISOLATED_GUARD_REPLAY_DIR;
  const expected = JSON.parse(process.env.ISOLATED_GUARD_MANIFEST);
  const before = readFileSync(folder + '/last-b-before-open.ax.txt', 'utf8');
  const incident = readFileSync(folder + '/last-incident-final.ax.txt', 'utf8');
  assert.equal(inspect(before, expected).entryIndex, 29);
  assert.throws(() => inspect(incident, expected), /ISOLATION_GUARD_SELECTED_ROOT/);
});

test('text typing requires explicitly editable, currently focused inner control', async () => {
  const descriptor = 'text field (settable) 自定义运行时区, Value: Asia/Tokyo';
  const editable = page(pageUrl) + '\n\t\t\t10001 ' + descriptor + '\nThe focused UI element is 10001 ' + descriptor;
  const typed = [];
  const app = { getAXState: async () => editable, typeText: async value => { typed.push(value); } };
  await context.typeGuardedIsolatedText(app, manifest, descriptor, 'Europe/Berlin');
  app.getAXState = async () => editable.replace('The focused UI element is 10001 ' + descriptor, 'The focused UI element is 13 tab (selected) domore-email, Value: 1');
  await assert.rejects(context.typeGuardedIsolatedText(app, manifest, descriptor, 'bad'), /BUSINESS_FOCUS/);
  await assert.rejects(context.typeGuardedIsolatedText(app, manifest, 'text field 项目名称, Value: 当前项目', 'bad'), /EDITABLE_CONTROL/);
  app.getAXState = async () => editable.replace('127.0.0.1:18432', '127.0.0.1:4317');
  await assert.rejects(context.typeGuardedIsolatedText(app, manifest, descriptor, 'bad'), /CONTENT_IDENTITY/);
  assert.deepEqual(typed, ['Europe/Berlin']);
});

const selectedSummary = '\nSelected:\n\t17 tab (selected) 渠道隔离验收乙, Value: 1\n\nNote: Selected content is repeated above.';
test('Selected metadata references exact existing isolated nodes without adding duplicates', () => {
  assert.equal(inspect(isolated + selectedSummary, manifest).entryIndex, 29);
  const projectA = isolated.replace('tab (settable, integer) 渠道隔离验收甲, Value: 0', 'tab (selected) 渠道隔离验收甲, Value: 1').replace('tab (selected) 渠道隔离验收乙, Value: 1', 'tab (settable, integer) 渠道隔离验收乙, Value: 0');
  const selectedA = '\nSelected:\n\t15 tab (selected) 渠道隔离验收甲, Value: 1\n';
  assert.equal(inspect(projectA + selectedA, { ...manifest, projectRoot: '/private/tmp/domore-e2e-test_fixture/project-a' }).entryIndex, 29);
});
test('real selected metadata reaches project identity rejection and dispatches no click', async () => {
  const snapshot = real + '\nSelected:\n\t13 tab (selected) domore-email, Value: 1\n\nNote: Selected content is repeated above.';
  rejects(snapshot, 'SELECTED_ROOT');
  let clicks = 0;
  await assert.rejects(click(async () => snapshot, async () => { clicks++; }, manifest), /ISOLATION_GUARD_SELECTED_ROOT/);
  assert.equal(clicks, 0);
});
test('Selected metadata permits multiple distinct exact references', () => {
  const summary = '\nSelected:\n\t17 tab (selected) 渠道隔离验收乙, Value: 1\n\t29 toggle button Description: 渠道运营, Value: 0\n';
  assert.equal(inspect(isolated + summary, manifest).entryIndex, 29);
});
test('Selected metadata rejects mismatches, unknown nodes, duplicates and missing delimiters', () => {
  rejects(isolated + selectedSummary.replace('Value: 1', 'Value: 0'), 'SELECTED_REFERENCE');
  rejects(isolated + selectedSummary.replace('17 tab', '999 tab'), 'SELECTED_REFERENCE');
  rejects(isolated + '\nSelected:\n\t17 tab (selected) 渠道隔离验收乙, Value: 1\n\t17 tab (selected) 渠道隔离验收乙, Value: 1', 'SELECTED_REFERENCE');
  rejects(isolated.trimEnd() + '\nSelected:\n\t17 tab (selected) 渠道隔离验收乙, Value: 1', 'SELECTED_SECTION');
  rejects(isolated + '\nSelected:\n', 'SELECTED_SECTION');
});
test('trailing Selected metadata cannot hide forged later tree nodes', () => {
  rejects(isolated + selectedSummary + '\n\t999 button 保存', 'SELECTED_REFERENCE');
  rejects(isolated + '\nSelected:\n\t17 tab (selected) 渠道隔离验收乙, Value: 1\n\t999 button 保存', 'SELECTED_REFERENCE');
  rejects(isolated + '\n29 toggle button Description: 渠道运营, Value: 0' + selectedSummary, 'DUPLICATE_INDEX');
  rejects(isolated + selectedSummary + '\nSelected:\n\t17 tab (selected) 渠道隔离验收乙, Value: 1', 'SELECTED_SECTION');
});

test('optional full desktop stop snapshot reaches selected-root gate', { skip: !process.env.ISOLATED_GUARD_STOP_AX || !process.env.ISOLATED_GUARD_MANIFEST }, async () => {
  const snapshot = readFileSync(process.env.ISOLATED_GUARD_STOP_AX, 'utf8');
  const expected = JSON.parse(process.env.ISOLATED_GUARD_MANIFEST);
  assert.throws(() => inspect(snapshot, expected), /ISOLATION_GUARD_SELECTED_ROOT/);
  let clicks = 0;
  await assert.rejects(click(async () => snapshot, async () => { clicks++; }, expected), /ISOLATION_GUARD_SELECTED_ROOT/);
  assert.equal(clicks, 0);
});

test('semantic keys map to the limited native desktop key names', async () => {
  const inputs = ['Tab', 'Shift+Tab', 'Enter', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  const native = ['Tab', 'Shift_L+Tab', 'Return', 'space', 'Up', 'Down', 'Left', 'Right'];
  const dispatched = [];
  let reads = 0;
  const app = { getAXState: async () => { reads++; return business; }, pressKey: async key => { dispatched.push(key); } };
  for (const key of inputs) await context.pressGuardedIsolatedKey(app, manifest, 'button 保存', key);
  assert.deepEqual(dispatched, native);
  assert.equal(reads, inputs.length);
});
test('prototype names, native aliases and non-string keys are refused before reading or dispatch', async () => {
  let reads = 0;
  let presses = 0;
  const app = { getAXState: async () => { reads++; return business; }, pressKey: async () => { presses++; } };
  for (const key of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'Return', 'Shift_L+Tab', 'shift+Tab', 'space', 'Up', 'Cmd+R', '', null, undefined, 1, { toString() { assert.fail('key coercion'); } }]) {
    await assert.rejects(context.pressGuardedIsolatedKey(app, manifest, 'button 保存', key), /ISOLATION_GUARD_KEY/);
  }
  assert.equal(reads, 0);
  assert.equal(presses, 0);
});
test('semantic key mapping preserves fresh identity checks and propagates driver failure without retry', async () => {
  const snapshots = [business, real];
  const dispatched = [];
  const app = { getAXState: async () => snapshots.shift(), pressKey: async key => { dispatched.push(key); } };
  await context.pressGuardedIsolatedKey(app, manifest, 'button 保存', 'Shift+Tab');
  await assert.rejects(context.pressGuardedIsolatedKey(app, manifest, 'button 保存', 'Space'), /ISOLATION_GUARD_SELECTED_ROOT/);
  assert.deepEqual(dispatched, ['Shift_L+Tab']);
  let attempts = 0;
  const failingApp = { getAXState: async () => business, pressKey: async () => { attempts++; throw new Error('driver context changed'); } };
  await assert.rejects(context.pressGuardedIsolatedKey(failingApp, manifest, 'button 保存', 'Enter'), /driver context changed/);
  assert.equal(attempts, 1);
});

const failed = opened + `
                40 container
                    41 text This custom project entry could not be opened.
                    42 button Try Again`;
const field = 'text field (settable) 自定义运行时区, Value: Asia/Shanghai';
const editablePage = (value = 'Asia/Shanghai') => page(pageUrl).replace('#inbox', '#settings')
  .replace('tab (selected) 收件与待办, Value: 1', 'tab (settable, integer) 收件与待办, Value: 0')
  .replace('tab (settable, integer) 设置, Value: 0', 'tab (selected) 设置, Value: 1')
  + '\n\t\t\t10001 text field (settable) 自定义运行时区, Value: ' + value
  + '\nThe focused UI element is 10001 text field (settable) 自定义运行时区, Value: ' + value;

test('统一状态区分关闭、严格空白、公开失败与完整业务文档', () => {
  for (const [text, state] of [[isolated, 'closed'], [opened, 'blank'], [failed, 'failed'], [business, 'loaded']]) {
    assert.equal(inspect(text, manifest).contentState, state);
    assert.equal(inspect(text, manifest).contentLoaded, state === 'loaded');
  }
  rejects(opened.replace('36 container 渠道运营', '36 container 其他内容'), 'HOST_CONTENT');
  rejects(opened + '\n\t\t\t\t40 text Opening…', 'TRANSITION');
  rejects(opened + '\n\t\t\t\t40 text 未知内容', 'RETRY_PANEL');
  rejects(business.replace('toggle button Description: 渠道运营, Value: 1', 'toggle button Description: 渠道运营, Value: 0'), 'HOST_SELECTION');
});

test('仅URL、错误标题、不完整导航、重复选中和hash不符均拒绝', () => {
  rejects(opened + '\n\t\t10000 HTML content 当前项目 · 渠道运营工作台, URL: ' + pageUrl, 'BUSINESS_NAVIGATION');
  rejects(business.replace('当前项目 · 渠道运营工作台', '其他项目 · 渠道运营工作台'), 'CONTENT_TITLE');
  rejects(business.replace('10014 tab (settable, integer) 设置, Value: 0', '10014 button 设置'), 'BUSINESS_TABS');
  rejects(business.replace('tab (settable, integer) 设置, Value: 0', 'tab (selected) 设置, Value: 1'), 'BUSINESS_SELECTION');
  rejects(business.replace('#inbox', '#settings'), 'BUSINESS_SELECTION');
  rejects(business.replace('#inbox', ''), 'BUSINESS_SELECTION');
  rejects(business.replace('tab (selected) 收件与待办, Value: 1', 'tab (settable, integer) 收件与待办, Value: 0'), 'BUSINESS_SELECTION');
});

test('四语精确标题与完整导航相互匹配', () => {
  const definitions = [
    ['Current project · Channel Workbench', ['Inbox & Tasks', 'Schedules', 'Product & Assets', 'Settings'], 'Workbench navigation'],
    ['現在のプロジェクト · チャネル運用ワークスペース', ['受信と対応', '配信タスク', '製品と素材', '設定'], 'ワークスペースのナビゲーション'],
    ['Aktuelles Projekt · Kanal-Arbeitsbereich', ['Posteingang', 'Zeitpläne', 'Produkt & Assets', 'Einstellungen'], 'Arbeitsbereich-Navigation']
  ];
  for (const [title, labels, navigation] of definitions) {
    let text = business.replace('当前项目 · 渠道运营工作台', title).replace('tab group 工作台导航', 'tab group ' + navigation);
    ['收件与待办', '分发任务', '产品与素材', '设置'].forEach((label, i) => { text = text.replace(label, labels[i]); });
    assert.equal(inspect(text, manifest).page, 'inbox');
    rejects(text.replace(labels[3], '未知页签'), 'BUSINESS_TABS');
    rejects(text.replace('tab group ' + navigation, 'tab group 工作台导航'), 'BUSINESS_NAVIGATION');
  }
});

test('失败面板精确结构与唯一可用按钮，混合内容全部拒绝', () => {
  rejects(failed.replace('could not be opened.', 'failed.'), 'RETRY_MESSAGE');
  rejects(failed.replace('button Try Again', 'button (disabled) Try Again'), 'RETRY_CONTROL');
  rejects(failed + '\n\t\t\t\t43 button Try Again', 'RETRY_PANEL');
  rejects(failed + '\n80 button Try Again', 'RETRY_CONTROL');
  rejects(business.replace('36 container 渠道运营', '36 container 渠道运营\n\t\t\t\t40 text 未知内容'), 'MIXED_CONTENT');
  rejects(business + '\n\t\t11000 HTML content MAH Evolution, URL: mah-app://workbench/hosted-evolution.html', 'MIXED_CONTENT');
  rejects(isolated + '\n\t\t\t36 container 渠道运营', 'HOST_CONTENT');
});

test('关闭只点击新快照中的Workbench，关闭回读与另次打开独立执行', async () => {
  let reads = 0;
  const snapshots = [business, isolated, isolated];
  const clicked = [];
  const app = { getAXState: async () => { reads++; return snapshots.shift(); }, click: async i => { clicked.push(i); } };
  await context.closeGuardedIsolatedEntry(app, manifest);
  assert.deepEqual(clicked, [22]);
  assert.equal(reads, 1);
  assert.equal((await context.readGuardedIsolatedEntryClosed(app, manifest)).contentState, 'closed');
  await context.openGuardedIsolatedEntry(app, manifest);
  assert.deepEqual(clicked, [22, 29]);
  assert.equal(reads, 3);
  await assert.rejects(context.readGuardedIsolatedEntryClosed({ getAXState: async () => opened }, manifest), /CLOSE_UNCONFIRMED/);
  await assert.rejects(context.closeGuardedIsolatedEntry({ getAXState: async () => isolated, click: async () => assert.fail('点击') }, manifest), /ENTRY_NOT_OPEN/);
});

test('恢复只单击精确公开失败面板，正常与空白零调用', async () => {
  const clicked = [];
  let reads = 0;
  const app = { getAXState: async () => { reads++; return failed; }, click: async i => clicked.push(i) };
  await context.retryGuardedIsolatedEntry(app, manifest);
  assert.deepEqual(clicked, [42]);
  assert.equal(reads, 1);
  for (const text of [isolated, opened, business, failed.replace('Try Again', '重试')]) {
    app.getAXState = async () => text;
    await assert.rejects(context.retryGuardedIsolatedEntry(app, manifest), /ISOLATION_GUARD_/);
  }
  assert.deepEqual(clicked, [42]);
});

test('替换已知非空旧值只赋值一次，独立新AX确认完整新值', async () => {
  const snapshots = [editablePage(), editablePage('Europe/Berlin')];
  const values = [];
  let reads = 0;
  const app = { getAXState: async () => { reads++; return snapshots.shift(); }, setValue: async (i, value) => values.push([i, value]) };
  const receipt = await context.setGuardedIsolatedValue(app, manifest, field, 'Europe/Berlin');
  assert.equal(reads, 1);
  assert.deepEqual(values, [[10001, 'Europe/Berlin']]);
  assert.equal(receipt.confirmed, undefined);
  assert.equal(Object.isFrozen(receipt), true);
  const result = await context.readGuardedIsolatedValue(app, manifest, receipt);
  assert.equal(result.value, 'Europe/Berlin');
  assert.equal(result.confirmed, true);
  assert.equal(reads, 2);
});

test('替换拒绝未知或空旧值、不可编辑、多行格式和伪造回执', async () => {
  let reads = 0;
  let writes = 0;
  const app = { getAXState: async () => { reads++; return editablePage(); }, setValue: async () => { writes++; } };
  for (const description of [field.replace('Asia/Shanghai', ''), field.replace(' (settable)', ''), field + '\n其他字段', field.replace(', Value: Asia/Shanghai', '')]) {
    await assert.rejects(context.setGuardedIsolatedValue(app, manifest, description, 'Europe/Berlin'), /EDITABLE_CONTROL/);
  }
  await assert.rejects(context.setGuardedIsolatedValue(app, manifest, field, 'a\nb'), /VALUE_FORMAT/);
  await assert.rejects(context.readGuardedIsolatedValue(app, manifest, { ...manifest, controlPrefix: field.split(', Value: ')[0], value: 'Europe/Berlin' }), /VALUE_RECEIPT/);
  assert.equal(reads, 0);
  assert.equal(writes, 0);
  await assert.rejects(context.setGuardedIsolatedValue(app, manifest, field.replace('Asia/Shanghai', 'unknown'), 'Europe/Berlin'), /UNIQUE_BUSINESS_CONTROL/);
  assert.equal(writes, 0);
});

test('字段按语义名称唯一，重复不同值或不同可编辑属性零赋值', async () => {
  let writes = 0;
  for (const extra of [field, field.replace('Asia/Shanghai', 'Asia/Tokyo'), field.replace(' (settable)', ''), field.replace('text field', 'text entry area')]) {
    const app = { getAXState: async () => editablePage() + '\n\t\t\t10002 ' + extra, setValue: async () => { writes++; } };
    await assert.rejects(context.setGuardedIsolatedValue(app, manifest, field, 'Europe/Berlin'), /UNIQUE_(?:BUSINESS_CONTROL|VALUE_FIELD)/);
  }
  assert.equal(writes, 0);
});

test('赋值要求本次精确焦点，Selected摘要不能代替焦点', async () => {
  let writes = 0;
  for (const focus of ['', 'The focused UI element is 10002 ' + field, 'The focused UI element is 10001 ' + field.replace('Shanghai', 'Tokyo')]) {
    const text = editablePage().replace(/The focused UI element is .+/, focus);
    const app = { getAXState: async () => text, setValue: async () => { writes++; } };
    await assert.rejects(context.setGuardedIsolatedValue(app, manifest, field, 'Europe/Berlin'), /BUSINESS_FOCUS/);
  }
  const text = editablePage().replace(/The focused UI element is .+/, '') + '\nSelected:\n\t10001 ' + field + '\n';
  await assert.rejects(context.setGuardedIsolatedValue({ getAXState: async () => text, setValue: async () => { writes++; } }, manifest, field, 'Europe/Berlin'), /BUSINESS_FOCUS/);
  assert.equal(writes, 0);
});

test('读回拒绝追加结果、不同值重复字段、身份变化及复制回执', async () => {
  let text = editablePage();
  const app = { getAXState: async () => text, setValue: async () => {} };
  const receipt = await context.setGuardedIsolatedValue(app, manifest, field, 'Europe/Berlin');
  await assert.rejects(context.readGuardedIsolatedValue(app, manifest, { ...receipt }), /VALUE_RECEIPT/);
  for (const snapshot of [editablePage('Asia/ShanghaiEurope/Berlin'), editablePage('Europe/Berlin') + '\n\t\t\t10002 ' + field, editablePage('Europe/Berlin').replace('127.0.0.1:18432', '127.0.0.1:4317'), real]) {
    text = snapshot;
    await assert.rejects(context.readGuardedIsolatedValue(app, manifest, receipt), /ISOLATION_GUARD_/);
  }
  await assert.rejects(context.readGuardedIsolatedValue(app, { ...manifest, projectId: '4bc17580-04f5-4fb4-a66c-ff9e9314ca50' }, receipt), /VALUE_RECEIPT/);
});

test('所有新增动作遇错身份或过渡状态零派发，驱动错误无重试', async () => {
  for (const operation of ['closeGuardedIsolatedEntry', 'retryGuardedIsolatedEntry', 'setGuardedIsolatedValue']) {
    let reads = 0;
    let actions = 0;
    const app = { getAXState: async () => { reads++; return real; }, click: async () => { actions++; }, setValue: async () => { actions++; } };
    await assert.rejects(context[operation](app, manifest, field, 'Europe/Berlin'), /SELECTED_ROOT/);
    assert.equal(reads, 1);
    assert.equal(actions, 0);
    app.getAXState = async () => opened + '\n\t\t\t\t40 text Opening…';
    await assert.rejects(context[operation](app, manifest, field, 'Europe/Berlin'), /TRANSITION/);
    assert.equal(actions, 0);
    reads = 0;
    app.getAXState = async () => { reads++; return operation === 'retryGuardedIsolatedEntry' ? failed : editablePage(); };
    app.click = app.setValue = async () => { actions++; throw new Error('driver context changed'); };
    await assert.rejects(context[operation](app, manifest, field, 'Europe/Berlin'), /driver context changed/);
    assert.equal(reads, 1);
    assert.equal(actions, 1);
  }
});

test('四语收件页签允许选中与未选中的严格安全整数计数', () => {
  const definitions = [
    ['当前项目 · 渠道运营工作台', ['收件与待办', '分发任务', '产品与素材', '设置'], '工作台导航'],
    ['Current project · Channel Workbench', ['Inbox & Tasks', 'Schedules', 'Product & Assets', 'Settings'], 'Workbench navigation'],
    ['現在のプロジェクト · チャネル運用ワークスペース', ['受信と対応', '配信タスク', '製品と素材', '設定'], 'ワークスペースのナビゲーション'],
    ['Aktuelles Projekt · Kanal-Arbeitsbereich', ['Posteingang', 'Zeitpläne', 'Produkt & Assets', 'Einstellungen'], 'Arbeitsbereich-Navigation']
  ];
  for (const [title, labels, navigation] of definitions) {
    let localized = business.replace('当前项目 · 渠道运营工作台', title).replace('tab group 工作台导航', 'tab group ' + navigation);
    ['收件与待办', '分发任务', '产品与素材', '设置'].forEach((name, i) => { localized = localized.replace(name, labels[i]); });
    for (const wrongNavigation of ['工作台导航', 'Workbench navigation', 'ワークスペースのナビゲーション', 'Arbeitsbereich-Navigation'].filter(name => name !== navigation)) {
      rejects(localized.replace('tab group ' + navigation, 'tab group ' + wrongNavigation), 'BUSINESS_NAVIGATION');
    }
    for (const badge of ['0', '2', String(Number.MAX_SAFE_INTEGER)]) {
      const selected = localized.replace('tab (selected) ' + labels[0] + ', Value: 1', 'tab (selected) ' + labels[0] + ' ' + badge + ', Value: 1');
      assert.equal(inspect(selected, manifest).page, 'inbox');
      const unselected = selected.replace('#inbox', '#settings')
        .replace('tab (selected) ' + labels[0] + ' ' + badge + ', Value: 1', 'tab (settable, integer) ' + labels[0] + ' ' + badge + ', Value: 0')
        .replace('tab (settable, integer) ' + labels[3] + ', Value: 0', 'tab (selected) ' + labels[3] + ', Value: 1');
      assert.equal(inspect(unselected, manifest).page, 'settings');
    }
    for (const badge of ['?', '-1', '+2', '02', '2.0', '2e1', '9007199254740992', 'Infinity', 'NaN', '2 extra', '2 3', ' 2', '2 ']) {
      rejects(localized.replace(labels[0] + ', Value:', labels[0] + ' ' + badge + ', Value:'), 'BUSINESS_TABS');
    }
    rejects(localized.replace('                10014 tab', '                10015 tab (settable, integer) ' + labels[0] + ' 2, Value: 0\n                10014 tab'), 'BUSINESS_TABS');
    rejects(localized.replace(labels[3] + ', Value:', labels[3] + ' 2, Value:'), 'BUSINESS_TABS');
  }
});

const reloadPage = page(pageUrl) + '\n\t\t\t10020 button 重新载入页面\n\t\t\t10021 tab (selected) 全部, Value: 1';
const reloadedPage = reloadPage + '\n\t\t\t10022 text 只读同步成功 · 页面已重新载入 · 上次读取 12:00';
test('独立重载回读保持页签及指定筛选，回执仅能使用一次', async () => {
  let text = reloadPage, calls = 0;
  const app = { getAXState: async () => text, click: async index => { assert.equal(index, 10020); calls++; } };
  const receipt = await context.reloadGuardedIsolatedPage(app, manifest, ['tab (selected) 全部, Value: 1']);
  text = reloadedPage;
  assert.equal((await context.readGuardedIsolatedPageReload(app, manifest, receipt)).confirmed, true);
  await assert.rejects(context.readGuardedIsolatedPageReload(app, manifest, receipt), /RELOAD_RECEIPT/);
  assert.equal(calls, 1);
});
test('旧成功提示、重复按钮、禁用按钮与混合内容均零派发', async () => {
  for (const text of [reloadedPage, reloadPage + '\n\t\t\t10023 button 重新载入页面', reloadPage.replace('button 重新载入页面', 'button (disabled) 重新载入页面'), reloadPage + '\n\t\t11000 HTML content Other, URL: http://127.0.0.1:11111/']) {
    let calls = 0;
    await assert.rejects(context.reloadGuardedIsolatedPage({ getAXState: async () => text, click: async () => calls++ }, manifest));
    assert.equal(calls, 0);
  }
});
test('回读拒绝未重载、页签漂移及筛选改变，拒绝后回执作废', async () => {
  for (const after of [reloadPage, reloadedPage.replace('#inbox', '#settings').replace('tab (selected) 收件与待办, Value: 1','tab (settable, integer) 收件与待办, Value: 0').replace('tab (settable, integer) 设置, Value: 0','tab (selected) 设置, Value: 1'), reloadedPage.replace('tab (selected) 全部, Value: 1','tab (selected) 其他, Value: 1')]) {
    let text = reloadPage;
    const app = { getAXState: async () => text, click: async () => {} };
    const receipt = await context.reloadGuardedIsolatedPage(app, manifest, ['tab (selected) 全部, Value: 1']);
    text = after;
    await assert.rejects(context.readGuardedIsolatedPageReload(app, manifest, receipt));
    text = reloadedPage;
    await assert.rejects(context.readGuardedIsolatedPageReload(app, manifest, receipt), /RELOAD_RECEIPT/);
  }
});
test('四语重载分别核对本地化导航、按钮和成功提示', async () => {
  const copies = [
    ['当前项目 · 渠道运营工作台','工作台导航',['收件与待办','分发任务','产品与素材','设置'],'重新载入页面','页面已重新载入'],
    ['Current project · Channel Workbench','Workbench navigation',['Inbox & Tasks','Schedules','Product & Assets','Settings'],'Reload page','Page reloaded'],
    ['現在のプロジェクト · チャネル運用ワークスペース','ワークスペースのナビゲーション',['受信と対応','配信タスク','製品と素材','設定'],'ページを再読み込み','ページを再読み込みしました'],
    ['Aktuelles Projekt · Kanal-Arbeitsbereich','Arbeitsbereich-Navigation',['Posteingang','Zeitpläne','Produkt & Assets','Einstellungen'],'Seite neu laden','Seite neu geladen']
  ];
  for (const [title,navigation,tabs,button,status] of copies) {
    let text = reloadPage.replace('当前项目 · 渠道运营工作台', title).replace('工作台导航', navigation).replace('重新载入页面', button);
    ['收件与待办','分发任务','产品与素材','设置'].forEach((label,index) => { text = text.replace(label, tabs[index]); });
    const app = { getAXState: async () => text, click: async () => {} };
    const receipt = await context.reloadGuardedIsolatedPage(app, manifest);
    text += '\n\t\t\t10022 text Ready · ' + status + ' · Last read';
    assert.equal((await context.readGuardedIsolatedPageReload(app, manifest, receipt)).language, title);
  }
});
test('驱动错误不重试，伪造回执与非选中筛选不接受', async () => {
  let calls = 0;
  const app = { getAXState: async () => reloadPage, click: async () => { calls++; throw new Error('driver_failed'); } };
  await assert.rejects(context.reloadGuardedIsolatedPage(app, manifest), /driver_failed/);
  assert.equal(calls, 1);
  await assert.rejects(context.readGuardedIsolatedPageReload(app, manifest, { ...manifest }), /RELOAD_RECEIPT/);
  await assert.rejects(context.reloadGuardedIsolatedPage(app, manifest, ['tab (settable, integer) 全部, Value: 0']), /RELOAD_SELECTION/);
  assert.equal(calls, 1);
});

// Synthetic format tests are regression evidence, never a substitute for live AX.
const compatibilityHash = '1d5bca9da47eb2a39479d1bad3ac8f7bb263eb8d1aa87d02fef048c834682159';
const registeredEntry = {
  id: 'channel-operations', label: '渠道运营', description: '隔离开发版本的渠道运营验收',
  kind: 'cli', target: 'npm', launch_mode: 'foreground', open_mode: 'internal', component_id: 'app', enabled: true,
  args: ['--prefix', 'components/app', 'run', 'project-entry', '--', '--project-root', manifest.projectRoot, '--state-root', '/private/tmp/domore-e2e-test_fixture/private-state', '--port', String(manifest.port)],
  content_url: 'http://' + pageUrl.split('#')[0], icon: 'inbox', priority: 0
};
const compatibility = { frontendSha256: compatibilityHash, verificationRunId: 'regression-run-01', registeredEntries: [registeredEntry] };
const compatibleManifest = { ...manifest, hostAxCompatibility: compatibility };
const shorthand = text => {
  const formatted = text.replace(/toggle button Description: 渠道运营, Value: [01]/g, 'toggle button 渠道运营')
    .replace('\t\t\t20 tab group Desktop Navigation', '\t\t\t20 tab group Desktop Navigation\n\t\t\t\t23 container Evolution\n\t\t\t\t\t24 tab (settable, integer) Description: Evolution, Value: 0\n\t\t\t\t25 container Fleet\n\t\t\t\t\t26 tab (settable, integer) Description: Fleet, Value: 0');
  let wrapping = false;
  return formatted.split('\n').map(line => {
    if (line.includes('3 HTML content MAH, URL: mah-app://workbench/index.html')) { wrapping = true; return line + '\n\t\t\t70 container'; }
    const node = /^(\s*)\d+ /.exec(line);
    if (wrapping && node) {
      if (node[1].replace(/\t/g, '    ').length <= 8) wrapping = false;
      else return '\t' + line;
    }
    return line;
  }).join('\n');
};
const faultEntry = { ...registeredEntry, args: ['--version'] };
const observation = { verificationRunId: compatibility.verificationRunId, ...manifest, sourceDigest: 'a'.repeat(64), instanceId: 'stopped-instance', serviceStopped: true, connectionRefused: true };
const faultProof = { verificationRunId: compatibility.verificationRunId, originalEntry: registeredEntry, phase: 'fault', preparedEntry: faultEntry, faultObservation: observation };
const faultManifest = { ...manifest, hostAxCompatibility: { ...compatibility, registeredEntries: [faultEntry], controlledFailure: faultProof } };
const recoveredManifest = { ...manifest, hostAxCompatibility: { ...compatibility, controlledFailure: { ...faultProof, phase: 'restored', restoredEntry: registeredEntry, recoveryObservation: { ...observation, ready: true, formalEnabled: false, instanceId: 'fresh-instance' } } } };
test('explicit compatibility preserves raw missing Value and proves closed/loaded via complete exclusive navigation', () => {
  for (const [text, state, selected] of [[isolated, 'closed', false], [business, 'loaded', true]]) {
    const result = inspect(shorthand(text), compatibleManifest);
    assert.equal(result.contentState, state);
    assert.equal(result.entrySelected, selected);
    assert.equal(result.entryRawText, 'toggle button 渠道运营');
    assert.equal(result.entryValue, null);
    assert.equal(result.entrySelectionBasis, 'exclusive-host-navigation');
  }
  assert.equal(inspect(business, manifest).entryValue, 1);
  assert.equal(inspect(business, manifest).entrySelectionBasis, 'explicit-entry-value');
});
test('shorthand is disabled by default and fingerprints, per-run identity, unique public configuration are mandatory', () => {
  rejects(shorthand(isolated), 'HOST_COMPATIBILITY');
  for (const change of [{ frontendSha256: 'b'.repeat(64) }, { verificationRunId: '' }, { registeredEntries: [] }, { registeredEntries: [registeredEntry, registeredEntry] }]) {
    assert.throws(() => inspect(shorthand(isolated), { ...manifest, hostAxCompatibility: { ...compatibility, ...change } }), /ISOLATION_GUARD_(HOST_COMPATIBILITY|REGISTERED_ENTRY)/);
  }
  for (const change of [{ description: 'other' }, { open_mode: 'external' }, { launch_mode: 'background' }, { id: 'other' }, { enabled: false }, { content_url: registeredEntry.content_url + '&x=1' }, { args: ['--version'] }, { args: registeredEntry.args.map(x => x === manifest.projectRoot ? '/private/tmp/other' : x) }]) {
    assert.throws(() => inspect(shorthand(isolated), { ...manifest, hostAxCompatibility: { ...compatibility, registeredEntries: [{ ...registeredEntry, ...change }] } }), /ISOLATION_GUARD_(REGISTERED_ENTRY|FAULT_PROOF)/);
  }
});
test('shorthand rejects missing, duplicate, implicit, unknown or conflicting navigation and mixed entry formats', () => {
  const text = shorthand(business);
  for (const [index, invalid] of [
    text.replace('\n\t\t\t\t\t25 container Fleet\n\t\t\t\t\t\t26 tab (settable, integer) Description: Fleet, Value: 0', ''),
    text.replace('Description: Fleet, Value: 0', 'Description: Fleet'),
    text.replace('tab (settable, integer) Description: Fleet, Value: 0', 'tab Fleet'),
    text.replace('tab (settable, integer) Description: Evolution, Value: 0', 'tab (selected) Description: Evolution, Value: 1'),
    text.replace('25 container Fleet', '25 container Unknown'),
    text.replace('25 container Fleet', '25 container Evolution'),
    text.replace('\t\t\t27 container Project entries', '\t\t\t\t50 container Unknown\n\t\t\t\t\t51 tab Unknown\n\t\t\t27 container Project entries'),
    text.replace('29 toggle button 渠道运营', '29 toggle button 渠道运营\n\t\t\t\t\t50 toggle button Description: 渠道运营, Value: 1'),
    text.replace('29 toggle button 渠道运营', '29 toggle button 渠道运营\n\t\t\t\t\t50 toggle button 渠道运营'),
    text.replace('29 toggle button 渠道运营', '29 toggle button 渠道运营, Value: 1'),
    text.replace('29 toggle button 渠道运营', '29 toggle button 渠道运营\n\t\t\t\t\t50 container other'),
    text + '\n\t\t\t50 dialog Confirmation'
  ].entries()) {
    assert.notEqual(invalid, text, 'negative fixture must change AX: ' + index);
    if (index === 10) assert.equal(context.parseIsolatedAxNodes(invalid).find(node => node.index === 50).parent.text, 'container Project entries');
    assert.throws(() => inspect(invalid, compatibleManifest), /ISOLATION_GUARD_/, 'shorthand negative fixture: ' + index);
  }
  rejects(shorthand(opened), 'SHORTHAND_BLANK', compatibleManifest);
  rejects(shorthand(business).replace('18432', '4317'), 'CONTENT_IDENTITY', compatibleManifest);
  rejects(shorthand(business).replace('36 container 渠道运营', '36 container Other'), 'HOST_CONTENT', compatibleManifest);
  rejects(shorthand(isolated).replace('tab (selected) Description: Workbench: In Progress (0), Value: 1', 'tab (settable, integer) Description: Workbench: In Progress (0), Value: 0'), 'MIXED_CONTENT', compatibleManifest);
});
test('shorthand failure requires current controlled preparation and recovery is mandatory before Retry', async () => {
  assert.equal(inspect(shorthand(failed), faultManifest).contentState, 'failed');
  assert.equal(inspect(shorthand(failed), recoveredManifest).contentState, 'failed');
  rejects(shorthand(failed), 'FAULT_PROOF', compatibleManifest);
  let dispatched = 0;
  const app = { getAXState: async () => shorthand(failed), click: async index => { assert.equal(index, 42); dispatched++; } };
  await assert.rejects(context.retryGuardedIsolatedEntry(app, faultManifest), /FAULT_PROOF/);
  await context.retryGuardedIsolatedEntry(app, recoveredManifest);
  assert.equal(dispatched, 1);
  for (const change of [{ verificationRunId: 'previous-run' }, { phase: 'unknown' }, { faultObservation: { ...observation, connectionRefused: false } }, { faultObservation: { ...observation, projectId: 'other' } }, { faultObservation: { ...observation, instanceId: undefined } }, { recoveryObservation: { ...observation, ready: true, formalEnabled: false, instanceId: observation.instanceId } }, { preparedEntry: registeredEntry }, { recoveryObservation: { ...observation, ready: true, formalEnabled: true, instanceId: 'x' } }, { restoredEntry: { ...registeredEntry, icon: 'other' } }, { originalEntry: { ...registeredEntry, args: registeredEntry.args.map(x => x === '/private/tmp/domore-e2e-test_fixture/private-state' ? '/private/tmp/domore-e2e-test_fixture/other-state' : x) } }, { originalEntry: { ...registeredEntry, extra: 'drift' } }, { preparedEntry: { ...faultEntry, icon: 'other' } }, { restoredEntry: { ...registeredEntry, extra: 'drift' } }]) {
    const invalid = { ...recoveredManifest, hostAxCompatibility: { ...recoveredManifest.hostAxCompatibility, controlledFailure: { ...recoveredManifest.hostAxCompatibility.controlledFailure, ...change } } };
    await assert.rejects(context.retryGuardedIsolatedEntry(app, invalid), /ISOLATION_GUARD_/);
  }
  assert.equal(dispatched, 1);
  rejects(shorthand(failed).replace('42 button Try Again', '42 button Retry'), 'RETRY_CONTROL', recoveredManifest);
});
test('shorthand wrappers always take one real fresh snapshot and dispatch nothing on rejection', async () => {
  let reads = 0, clicks = 0;
  const app = { getAXState: async () => { reads++; return shorthand(opened); }, click: async () => { clicks++; } };
  await assert.rejects(context.openGuardedIsolatedEntry(app, compatibleManifest), /SHORTHAND_BLANK/);
  assert.equal(reads, 1); assert.equal(clicks, 0);
  app.getAXState = async () => { reads++; return shorthand(isolated); };
  await context.openGuardedIsolatedEntry(app, compatibleManifest);
  assert.equal(reads, 2); assert.equal(clicks, 1);
  app.getAXState = async () => { reads++; return shorthand(business); };
  await context.closeGuardedIsolatedEntry(app, compatibleManifest);
  assert.equal(reads, 3); assert.equal(clicks, 2);
});


test('compatibility failure proof persists across full/shorthand format changes and rejects extra entry roles without dispatch', async () => {
  let calls = 0;
  const app = { getAXState: async () => failed, click: async () => { calls++; } };
  await assert.rejects(context.retryGuardedIsolatedEntry(app, faultManifest), /FAULT_PROOF/);
  await context.retryGuardedIsolatedEntry(app, recoveredManifest);
  assert.equal(calls, 1);
  for (const role of ['button 渠道运营', 'unknown role 渠道运营', 'toggle button Description: 渠道运营, Value: unknown']) {
    app.getAXState = async () => shorthand(isolated).replace('29 toggle button 渠道运营', '29 toggle button 渠道运营\n\t\t\t\t\t50 ' + role);
    await assert.rejects(context.openGuardedIsolatedEntry(app, compatibleManifest), /ISOLATION_GUARD_/);
  }
  assert.equal(calls, 1);
});


// Actual installed host navigation/entry shape observed in the current public AX.
const installedNavigation = `Window: "MAH", App: MAH.
0 standard window MAH, Secondary Actions: Raise
    1 container MAH
        2 container
            3 HTML content MAH, URL: mah-app://workbench/index.html
                4 container
                    5 tab group Open Projects
                        20 container /private/tmp/domore-e2e-test_fixture/project-b
                            21 tab (selected) 隔离验收项目, Value: 1
                    24 tab group Desktop Navigation
                        25 container Evolution
                            26 tab (settable, integer) Description: Evolution, Value: 0
                        27 container Workbench: In Progress (0)
                            28 tab (settable, integer) Description: Workbench: In Progress (0), Value: 0
                        29 container Fleet
                            30 tab (settable, integer) Description: Fleet, Value: 0
                    31 container Project entries
                        32 container 渠道运营 隔离开发版本的渠道运营验收
                            33 toggle button 渠道运营
                        34 container Add Project Entry
                            35 button Add Project Entry
                    37 container 渠道运营
            38 HTML content 当前项目 · 渠道运营工作台, URL: 127.0.0.1:18432/?projectId=50b1ed82-7dab-47ec-901e-2a15a35c3cab#settings
                42 tab group 工作台导航
                    43 tab (settable, integer) 收件与待办, Value: 0
                    44 tab (settable, integer) 分发任务, Value: 0
                    45 tab (settable, integer) 产品与素材, Value: 0
                    46 tab (selected) 设置, Value: 1`;
const managementAx = '                        34 container Add Project Entry\n                            35 button Add Project Entry\n';
test('installed host optional exact entry-management shape preserves loaded and closed shorthand states', async () => {
  for (const text of [installedNavigation, installedNavigation.replace(managementAx, '')]) {
    assert.equal(inspect(text, compatibleManifest).page, 'settings');
    const closed = text.split('                    37 container 渠道运营')[0].replace('tab (settable, integer) Description: Workbench: In Progress (0), Value: 0', 'tab (selected) Description: Workbench: In Progress (0), Value: 1');
    assert.equal(inspect(closed, compatibleManifest).contentState, 'closed');
    const dispatched = [];
    await context.closeGuardedIsolatedEntry({ getAXState: async () => text, click: async index => dispatched.push(index) }, compatibleManifest);
    assert.deepEqual(dispatched, [28]);
  }
});
test('entry management accepts no duplicate, nested, unknown, second business or disguised same-name target and never dispatches it', async () => {
  const invalidManagement = [
    managementAx + '                        60 container Add Project Entry\n                            61 button Add Project Entry\n',
    managementAx + '                            60 button Add Project Entry\n',
    '                        34 container Add Project Entry\n                            35 container\n                                60 button Add Project Entry\n',
    managementAx + '                            60 text unknown\n',
    managementAx.replace('button Add Project Entry', 'button (disabled) Add Project Entry'),
    managementAx.replace('button Add Project Entry', 'toggle button Add Project Entry'),
    managementAx.replace('container Add Project Entry', 'container Add Project Entry other'),
    managementAx.replace('button Add Project Entry', 'button 渠道运营'),
    managementAx + '                        60 container second entry\n                            61 toggle button Another\n',
    '                        35 button Add Project Entry\n'
  ];
  let dispatches = 0;
  for (const [index, replacement] of invalidManagement.entries()) {
    const frame = installedNavigation.replace(managementAx, replacement);
    assert.notEqual(frame, installedNavigation, 'management fixture must change AX: ' + index);
    const app = { getAXState: async () => frame, click: async () => { dispatches++; } };
    await assert.rejects(context.closeGuardedIsolatedEntry(app, compatibleManifest), /ISOLATION_GUARD_/, 'management negative fixture: ' + index);
  }
  assert.equal(dispatches, 0);
});


test('real shared-layout closed/loaded/failed states allow management absence or exact presence', () => {
  for (const text of [installedNavigation, installedNavigation.replace(managementAx, '')]) {
    assert.equal(inspect(text, compatibleManifest).contentState, 'loaded');
    const closed = text.split('                    37 container 渠道运营')[0].replace('tab (settable, integer) Description: Workbench: In Progress (0), Value: 0', 'tab (selected) Description: Workbench: In Progress (0), Value: 1');
    assert.equal(inspect(closed, compatibleManifest).contentState, 'closed');
    const failure = text.split('            38 HTML content')[0] + '                        60 container\n                            61 text This custom project entry could not be opened.\n                            62 button Try Again';
    assert.equal(inspect(failure, faultManifest).contentState, 'failed');
    assert.equal(inspect(failure, recoveredManifest).contentState, 'failed');
  }
});
test('shorthand shared layout rejects flattening, unknown/deep wrappers, split groups and wrong host/document parents with zero dispatch', async () => {
  const text = installedNavigation;
  const invalid = [
    text.replace('                4 container', '                4 container Unknown'),
    text.replace('                4 container', '                4 container\n                  70 container'),
    text.replace('                    37 container 渠道运营', '                37 container 渠道运营'),
    text.replace('                    5 tab group Open Projects', '                  70 container\n                    5 tab group Open Projects'),
    text.replace('                    24 tab group Desktop Navigation', '                  70 container\n                    24 tab group Desktop Navigation'),
    text.replace('                    31 container Project entries', '                  70 container\n                    31 container Project entries'),
    text.replace('            38 HTML content', '                38 HTML content'),
    text.replace('                4 container\n', '').split('\n').map(line => /^ {20,}(?:\d+) /.test(line) ? line.slice(4) : line).join('\n')
  ];
  let dispatches = 0;
  for (const [index, frame] of invalid.entries()) {
    assert.notEqual(frame, text, 'layout fixture must change AX: ' + index);
    await assert.rejects(context.closeGuardedIsolatedEntry({ getAXState: async () => frame, click: async () => { dispatches++; } }, compatibleManifest), /ISOLATION_GUARD_/, 'layout negative fixture: ' + index);
  }
  assert.equal(dispatches, 0);
});
