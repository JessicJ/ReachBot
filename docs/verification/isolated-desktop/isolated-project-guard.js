/* 使用前把完整声明粘贴到 CUA REPL。 */
function validateIsolatedManifest(manifest) {
  function reject(code) { throw new Error('ISOLATION_GUARD_' + code); }
  if (!manifest || typeof manifest !== 'object') reject('MANIFEST_REQUIRED');
  const { projectRoot, projectId, port } = manifest;
  if (typeof projectRoot !== 'string' || !/^\/private\/tmp\/domore-e2e-[A-Za-z0-9_-]+\/project-[ab]$/.test(projectRoot)) reject('ROOT');
  if (typeof projectId !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(projectId) || projectId.toLowerCase() === '6376d0b1-dbf0-433c-9613-7b03efdf2e52') reject('PROJECT_ID');
  if (!Number.isInteger(port) || port < 1024 || port > 65535 || port === 4317) reject('PORT');
  const expected = { projectRoot, projectId, port };
  if (manifest.hostAxCompatibility !== undefined) {
    const compatibility = manifest.hostAxCompatibility;
    if (!compatibility || compatibility.frontendSha256 !== '1d5bca9da47eb2a39479d1bad3ac8f7bb263eb8d1aa87d02fef048c834682159' || typeof compatibility.verificationRunId !== 'string' || !/^[A-Za-z0-9_-]{8,100}$/.test(compatibility.verificationRunId)) reject('HOST_COMPATIBILITY');
    if (!Array.isArray(compatibility.registeredEntries) || compatibility.registeredEntries.length !== 1) reject('REGISTERED_ENTRY');
    const entry = compatibility.registeredEntries[0];
    const mode = inspectIsolatedRegisteredEntry(entry, expected);
    if (mode === 'fault' && !compatibility.controlledFailure) reject('FAULT_PROOF');
    expected.hostAxCompatibility = JSON.parse(JSON.stringify(compatibility));
    if (compatibility.controlledFailure) requireIsolatedControlledFailure(expected);
  }
  return expected;
}

// These are independently read public configuration facts in a trusted per-run manifest,
// never values inferred from the page being inspected.
function inspectIsolatedRegisteredEntry(entry, expected) {
  const reject = () => { throw new Error('ISOLATION_GUARD_REGISTERED_ENTRY'); };
  if (!entry || entry.id !== 'channel-operations' || entry.label !== '渠道运营' || entry.description !== '隔离开发版本的渠道运营验收' || entry.kind !== 'cli' || entry.target !== 'npm' || entry.launch_mode !== 'foreground' || entry.open_mode !== 'internal' || entry.component_id !== 'app' || entry.enabled !== true || entry.content_url !== 'http://127.0.0.1:' + expected.port + '/?projectId=' + expected.projectId) reject();
  if (!Array.isArray(entry.args)) reject();
  if (JSON.stringify(entry.args) === JSON.stringify(['--version'])) return 'fault';
  const args = entry.args;
  const prefix = expected.projectRoot.slice(0, expected.projectRoot.lastIndexOf('/')) + '/';
  if (args.length !== 11 || JSON.stringify(args.slice(0, 8)) !== JSON.stringify(['--prefix', 'components/app', 'run', 'project-entry', '--', '--project-root', expected.projectRoot, '--state-root']) || typeof args[8] !== 'string' || !args[8].startsWith(prefix) || args[8].slice(prefix.length).includes('/') || !/^[A-Za-z0-9_-]+$/.test(args[8].slice(prefix.length)) || args[8] === expected.projectRoot || args[9] !== '--port' || args[10] !== String(expected.port)) reject();
  return 'normal';
}

function isolatedEntryConfiguration(entry, omitArgs = false) {
  return JSON.stringify(Object.keys(entry).filter(key => key !== 'registered_by' && (!omitArgs || key !== 'args')).sort().map(key => [key, entry[key]]));
}

function requireIsolatedControlledFailure(expected, restoredRequired = false) {
  const reject = () => { throw new Error('ISOLATION_GUARD_FAULT_PROOF'); };
  const compatibility = expected.hostAxCompatibility;
  const proof = compatibility?.controlledFailure;
  if (!proof || proof.verificationRunId !== compatibility.verificationRunId || !['fault', 'restored'].includes(proof.phase)) reject();
  const observation = proof.faultObservation;
  function sameRun(value) {
    return value && value.verificationRunId === compatibility.verificationRunId && value.projectRoot === expected.projectRoot && value.projectId === expected.projectId && value.port === expected.port;
  }
  if (!sameRun(observation) || observation.serviceStopped !== true || observation.connectionRefused !== true || typeof observation.instanceId !== 'string' || !observation.instanceId || !/^[0-9a-f]{64}$/.test(observation.sourceDigest || '')) reject();
  if (inspectIsolatedRegisteredEntry(proof.originalEntry, expected) !== 'normal' || inspectIsolatedRegisteredEntry(proof.preparedEntry, expected) !== 'fault' || isolatedEntryConfiguration(proof.originalEntry, true) !== isolatedEntryConfiguration(proof.preparedEntry, true)) reject();
  const current = compatibility.registeredEntries[0];
  if (proof.phase === 'fault') {
    if (restoredRequired || isolatedEntryConfiguration(current) !== isolatedEntryConfiguration(proof.preparedEntry)) reject();
  } else {
    if (inspectIsolatedRegisteredEntry(proof.restoredEntry, expected) !== 'normal' || isolatedEntryConfiguration(current) !== isolatedEntryConfiguration(proof.restoredEntry) || isolatedEntryConfiguration(proof.originalEntry) !== isolatedEntryConfiguration(proof.restoredEntry)) reject();
    const recovery = proof.recoveryObservation;
    if (!sameRun(recovery) || recovery.ready !== true || recovery.formalEnabled !== false || typeof recovery.instanceId !== 'string' || !recovery.instanceId || recovery.instanceId === observation.instanceId || recovery.sourceDigest !== observation.sourceDigest) reject();
  }
}

function parseIsolatedAxNodes(axText) {
  const nodes = [];
  const stack = [];
  const byIndex = new Map();
  const selectedReferences = new Set();
  let section = 'tree';
  let previousBlank = false;
  for (const line of axText.split('\n')) {
    if (line === 'Selected:') {
      if (section !== 'tree' || !previousBlank || nodes.length === 0) throw new Error('ISOLATION_GUARD_SELECTED_SECTION');
      section = 'selected';
      previousBlank = false;
      continue;
    }
    const match = /^(\s*)(\d+) (.+)$/.exec(line);
    if (section !== 'tree') {
      if (section === 'selected' && line.startsWith('Note: ')) {
        if (selectedReferences.size === 0) throw new Error('ISOLATION_GUARD_SELECTED_SECTION');
        section = 'note';
      } else if (match) {
        const index = Number(match[2]);
        const original = byIndex.get(index);
        if (section !== 'selected' || match[1].length === 0 || String(index) !== match[2] || !original || original.text !== match[3] || selectedReferences.has(index)) throw new Error('ISOLATION_GUARD_SELECTED_REFERENCE');
        selectedReferences.add(index);
      } else if (line.trim() !== '' && section !== 'note') {
        throw new Error('ISOLATION_GUARD_SELECTED_SECTION');
      }
      previousBlank = line.trim() === '';
      continue;
    }
    previousBlank = line.trim() === '';
    if (!match) continue;
    const indent = match[1].replace(/\t/g, '    ').length;
    const index = Number(match[2]);
    if (byIndex.has(index)) throw new Error('ISOLATION_GUARD_DUPLICATE_INDEX');
    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
    const node = { index, indent, text: match[3], parent: stack[stack.length - 1] || null };
    nodes.push(node);
    byIndex.set(index, node);
    stack.push(node);
  }
  if (section === 'selected' && selectedReferences.size === 0) throw new Error('ISOLATION_GUARD_SELECTED_SECTION');
  return nodes;
}

function inspectIsolatedProjectSnapshot(axText, manifest) {
  const expected = validateIsolatedManifest(manifest);
  function reject(code) { throw new Error('ISOLATION_GUARD_' + code); }
  if (typeof axText !== 'string' || !axText.startsWith('Window: "MAH", App: MAH.\n')) reject('WINDOW');
  const nodes = parseIsolatedAxNodes(axText);
  function under(node, ancestor) {
    for (let current = node.parent; current; current = current.parent) if (current === ancestor) return true;
    return false;
  }
  function only(candidates, code) {
    if (candidates.length !== 1) reject(code);
    return candidates[0];
  }
  const workspace = only(nodes.filter(node => node.text === 'HTML content MAH, URL: mah-app://workbench/index.html'), 'WORKBENCH');
  const projects = only(nodes.filter(node => node.text === 'tab group Open Projects' && under(node, workspace)), 'PROJECT_GROUP');
  const selected = only(nodes.filter(node => under(node, projects) && /^tab \(selected\) .+, Value: 1$/.test(node.text)), 'SELECTED_PROJECT');
  const parentText = selected.parent && selected.parent.text;
  const exactPath = 'container ' + expected.projectRoot;
  if (parentText !== exactPath) {
    const suffix = typeof parentText === 'string' && parentText.startsWith(exactPath + ' ') ? parentText.slice(exactPath.length + 1) : '';
    if (!/^\d+ lines \d+ files \d+ folders \d+ rules$/.test(suffix)) reject('SELECTED_ROOT');
  }
  const selectedValues = nodes.filter(node => under(node, projects) && /^tab\b/.test(node.text) && /, Value: 1$/.test(node.text));
  if (selectedValues.length !== 1 || selectedValues[0] !== selected) reject('AMBIGUOUS_SELECTION');
  const entries = only(nodes.filter(node => node.text === 'container Project entries' && under(node, workspace)), 'ENTRY_GROUP');
  const entryContainer = only(nodes.filter(node => node.parent === entries && node.text === 'container 渠道运营 隔离开发版本的渠道运营验收'), 'ISOLATED_ENTRY');
  const entry = only(nodes.filter(node => node.parent === entryContainer && (/^toggle button Description: 渠道运营, Value: [01]$/.test(node.text) || node.text === 'toggle button 渠道运营')), 'ENTRY_TOGGLE');
  if (nodes.filter(node => under(node, workspace) && /^toggle button.*渠道运营/.test(node.text)).length !== 1) reject('DUPLICATE_ENTRY');
  const shorthand = entry.text === 'toggle button 渠道运营';
  if (shorthand && !expected.hostAxCompatibility) reject('HOST_COMPATIBILITY');
  if (shorthand) {
    const entryRoots = nodes.filter(node => node.parent === entries);
    const managementRoots = entryRoots.filter(node => node.text === 'container Add Project Entry');
    if (managementRoots.length > 1 || entryRoots.length !== 1 + managementRoots.length || nodes.filter(node => under(node, entryContainer)).length !== 1) reject('ISOLATED_ENTRY');
    if (managementRoots.length === 1) {
      const management = managementRoots[0];
      const descendants = nodes.filter(node => under(node, management));
      if (descendants.length !== 1 || descendants[0].parent !== management || descendants[0].text !== 'button Add Project Entry') reject('ISOLATED_ENTRY');
    }
  }
  if (nodes.some(node => under(node, entries) && node !== entryContainer && node !== entry && node.text.includes('渠道运营'))) reject('DUPLICATE_ENTRY');
  const navigation = only(nodes.filter(node => node.text === 'tab group Desktop Navigation' && under(node, workspace)), 'HOST_NAVIGATION');
  const workbenchContainer = only(nodes.filter(node => node.parent === navigation && /^container Workbench: In Progress \(\d+\)$/.test(node.text)), 'HOST_WORKBENCH');
  const label = workbenchContainer.text.slice('container '.length);
  const workbench = only(nodes.filter(node => node.parent === workbenchContainer && (node.text === 'tab (selected) Description: ' + label + ', Value: 1' || node.text === 'tab (settable, integer) Description: ' + label + ', Value: 0')), 'HOST_WORKBENCH');
  let entrySelected = entry.text.endsWith('Value: 1');
  let shorthandLayout = null;
  if (shorthand) {
    shorthandLayout = projects.parent;
    if (!shorthandLayout || shorthandLayout.text !== 'container' || shorthandLayout.parent !== workspace || navigation.parent !== shorthandLayout || entries.parent !== shorthandLayout) reject('HOST_LAYOUT');
    const containers = nodes.filter(node => node.parent === navigation);
    if (containers.length !== 3) reject('HOST_NAVIGATION');
    const navigationTabs = ['Evolution', label, 'Fleet'].map(name => {
      const container = only(containers.filter(node => node.text === 'container ' + name), 'HOST_NAVIGATION');
      const children = nodes.filter(node => under(node, container));
      return only(children.filter(node => node.parent === container && (node.text === 'tab (selected) Description: ' + name + ', Value: 1' || node.text === 'tab (settable, integer) Description: ' + name + ', Value: 0') && children.length === 1), 'HOST_NAVIGATION');
    });
    const active = navigationTabs.filter(node => node.text.endsWith('Value: 1'));
    if (active.length !== 0 && (active.length !== 1 || active[0] !== workbench)) reject('HOST_SELECTION');
    entrySelected = active.length === 0;
  }
  const selectedNavigation = nodes.filter(node => under(node, navigation) && /^tab /.test(node.text) && /, Value: 1$/.test(node.text));
  if (entrySelected ? selectedNavigation.length !== 0 : selectedNavigation.length !== 1 || selectedNavigation[0] !== workbench) reject('HOST_SELECTION');
  if (nodes.some(node => /^(?:alert|dialog|progress indicator)(?: |$)/.test(node.text) || /^text Opening/.test(node.text))) reject('TRANSITION');
  const hostContents = nodes.filter(node => node.text === 'container 渠道运营' && under(node, workspace));
  if (hostContents.length > 1) reject('HOST_CONTENT');
  const businessViews = [];
  for (const node of nodes) {
    if (!/^HTML content /.test(node.text) || node === workspace) continue;
    const urlMatch = /, URL: (.+)$/.exec(node.text);
    if (!urlMatch) reject('CONTENT_URL');
    const raw = urlMatch[1];
    if (raw === 'mah-app://workbench/hosted-evolution.html') {
      if (entrySelected) reject('MIXED_CONTENT');
      continue;
    }
    let url;
    try { url = new URL(raw.startsWith('127.0.0.1:') ? 'http://' + raw : raw); } catch { reject('CONTENT_URL'); }
    if (url.username !== '' || url.password !== '' || url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || url.port !== String(expected.port) || url.pathname !== '/' || url.searchParams.getAll('projectId').length !== 1 || url.searchParams.get('projectId') !== expected.projectId || [...url.searchParams.keys()].some(key => key !== 'projectId')) reject('CONTENT_IDENTITY');
    if (node.parent !== workspace.parent) reject('CONTENT_LOCATION');
    businessViews.push({ node, url });
  }
  if (businessViews.length > 1) reject('DUPLICATE_CONTENT');
  let contentState = 'closed';
  let retryIndex = null;
  let page = null;
  if (!entrySelected) {
    if (hostContents.length || businessViews.length) reject('HOST_CONTENT');
  } else {
    const host = only(hostContents, 'HOST_CONTENT');
    if (shorthand && host.parent !== shorthandLayout) reject('HOST_CONTENT');
    const hostChildren = nodes.filter(node => under(node, host));
    if (businessViews.length) {
      if (hostChildren.length) reject('MIXED_CONTENT');
      const { node: document, url } = businessViews[0];
      const definitions = [
        ['当前项目 · 渠道运营工作台', ['收件与待办', '分发任务', '产品与素材', '设置'], '工作台导航'],
        ['Current project · Channel Workbench', ['Inbox & Tasks', 'Schedules', 'Product & Assets', 'Settings'], 'Workbench navigation'],
        ['現在のプロジェクト · チャネル運用ワークスペース', ['受信と対応', '配信タスク', '製品と素材', '設定'], 'ワークスペースのナビゲーション'],
        ['Aktuelles Projekt · Kanal-Arbeitsbereich', ['Posteingang', 'Zeitpläne', 'Produkt & Assets', 'Einstellungen'], 'Arbeitsbereich-Navigation']
      ];
      const definition = only(definitions.filter(([title]) => document.text.slice(0, document.text.lastIndexOf(', URL: ')) === 'HTML content ' + title), 'CONTENT_TITLE');
      const tabs = only(nodes.filter(node => node.text === 'tab group ' + definition[2] && under(node, document)), 'BUSINESS_NAVIGATION');
      const children = nodes.filter(node => node.parent === tabs);
      if (children.length !== 4) reject('BUSINESS_TABS');
      const pages = ['inbox', 'tasks', 'assets', 'settings'];
      const selectedTabs = [];
      definition[1].forEach((name, index) => {
        const tab = only(children.filter(node => {
          const match = /^tab (?:\(selected\) (.+), Value: 1|\(settable, integer\) (.+), Value: 0)$/.exec(node.text);
          const text = match && (match[1] || match[2]);
          if (text === name) return true;
          const badge = index === 0 && text?.startsWith(name + ' ') ? text.slice(name.length + 1) : '';
          return /^(?:0|[1-9]\d*)$/.test(badge) && Number.isSafeInteger(Number(badge));
        }), 'BUSINESS_TABS');
        if (tab.text.endsWith('Value: 1')) selectedTabs.push(pages[index]);
      });
      if (selectedTabs.length !== 1 || url.hash !== '#' + selectedTabs[0]) reject('BUSINESS_SELECTION');
      page = selectedTabs[0];
      contentState = 'loaded';
    } else if (hostChildren.length === 0) {
      if (shorthand) reject('SHORTHAND_BLANK');
      contentState = 'blank';
    }
    else {
      const panel = only(hostChildren.filter(node => node.parent === host && node.text === 'container'), 'RETRY_PANEL');
      const children = nodes.filter(node => node.parent === panel);
      if (hostChildren.length !== 3 || children.length !== 2) reject('RETRY_PANEL');
      only(children.filter(node => node.text === 'text This custom project entry could not be opened.'), 'RETRY_MESSAGE');
      const retry = only(children.filter(node => node.text === 'button Try Again'), 'RETRY_CONTROL');
      if (nodes.filter(node => node.text === 'button Try Again').length !== 1) reject('RETRY_CONTROL');
      retryIndex = retry.index;
      if (expected.hostAxCompatibility) requireIsolatedControlledFailure(expected);
      contentState = 'failed';
    }
  }
  return Object.freeze({ ...expected, entryIndex: entry.index, entryRawText: entry.text, entryValue: shorthand ? null : Number(entrySelected), entrySelectionBasis: shorthand ? 'exclusive-host-navigation' : 'explicit-entry-value', entrySelected, contentState, contentLoaded: contentState === 'loaded', contentIndex: businessViews[0]?.node.index ?? null, page, workbenchIndex: workbench.index, retryIndex });
}

async function guardedIsolatedEntryClick(readFreshAxText, clickFreshIndex, manifest) {
  if (typeof readFreshAxText !== 'function' || typeof clickFreshIndex !== 'function') throw new Error('ISOLATION_GUARD_CALLBACKS');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const freshText = await readFreshAxText();
  const checked = inspectIsolatedProjectSnapshot(freshText, expected);
  if (checked.contentState !== 'closed') throw new Error('ISOLATION_GUARD_ENTRY_ALREADY_OPEN');
  return await clickFreshIndex(checked.entryIndex);
}

async function openGuardedIsolatedEntry(app, manifest) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.click !== 'function') throw new Error('ISOLATION_GUARD_APP');
  return guardedIsolatedEntryClick(
    () => app.getAXState({ disableDiffing: true, emit: false }),
    index => app.click(index),
    manifest
  );
}

function inspectIsolatedBusinessTarget(axText, manifest, exactControlText) {
  const checked = inspectIsolatedProjectSnapshot(axText, manifest);
  if (!checked.contentLoaded) throw new Error('ISOLATION_GUARD_CONTENT_REQUIRED');
  if (typeof exactControlText !== 'string' || !/^(?:button|toggle button|tab|pop up button|text entry area|text field|check box|checkbox|combo box)(?: |$)/.test(exactControlText)) throw new Error('ISOLATION_GUARD_CONTROL');
  const nodes = parseIsolatedAxNodes(axText);
  const root = nodes.find(node => node.index === checked.contentIndex);
  const matches = nodes.filter(node => {
    if (node.text !== exactControlText) return false;
    for (let parent = node.parent; parent; parent = parent.parent) if (parent === root) return true;
    return false;
  });
  if (matches.length !== 1) throw new Error('ISOLATION_GUARD_UNIQUE_BUSINESS_CONTROL');
  return Object.freeze({ ...checked, controlIndex: matches[0].index });
}

async function clickGuardedIsolatedControl(app, manifest, exactControlText) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.click !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const freshText = await app.getAXState({ disableDiffing: true, emit: false });
  const checked = inspectIsolatedBusinessTarget(freshText, expected, exactControlText);
  return await app.click(checked.controlIndex);
}

function requireIsolatedFocus(text, index, description) {
  const focus = [...text.matchAll(/^The focused UI element is (\d+) (.+)$/gm)];
  if (focus.length !== 1 || Number(focus[0][1]) !== index || focus[0][2] !== description) throw new Error('ISOLATION_GUARD_BUSINESS_FOCUS');
}

async function pressGuardedIsolatedKey(app, manifest, exactFocusedControlText, key) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.pressKey !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const nativeKeys = {
    Tab: 'Tab',
    'Shift+Tab': 'Shift_L+Tab',
    Enter: 'Return',
    Space: 'space',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left',
    ArrowRight: 'Right'
  };
  if (typeof key !== 'string' || !Object.hasOwn(nativeKeys, key)) throw new Error('ISOLATION_GUARD_KEY');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const freshText = await app.getAXState({ disableDiffing: true, emit: false });
  const checked = inspectIsolatedBusinessTarget(freshText, expected, exactFocusedControlText);
  requireIsolatedFocus(freshText, checked.controlIndex, exactFocusedControlText);
  return await app.pressKey(nativeKeys[key]);
}

async function selectGuardedIsolatedProject(app, manifest) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.click !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const freshText = await app.getAXState({ disableDiffing: true, emit: false });
  if (typeof freshText !== 'string' || !freshText.startsWith('Window: "MAH", App: MAH.\n')) throw new Error('ISOLATION_GUARD_WINDOW');
  const nodes = parseIsolatedAxNodes(freshText);
  const workspaces = nodes.filter(node => node.text === 'HTML content MAH, URL: mah-app://workbench/index.html');
  if (workspaces.length !== 1) throw new Error('ISOLATION_GUARD_WORKBENCH');
  function below(node, root) { for (let p = node.parent; p; p = p.parent) if (p === root) return true; return false; }
  const groups = nodes.filter(node => node.text === 'tab group Open Projects' && below(node, workspaces[0]));
  if (groups.length !== 1) throw new Error('ISOLATION_GUARD_PROJECT_GROUP');
  const prefix = 'container ' + expected.projectRoot;
  const containers = nodes.filter(node => node.parent === groups[0] && (node.text === prefix || node.text.startsWith(prefix + ' ') && /^\d+ lines \d+ files \d+ folders \d+ rules$/.test(node.text.slice(prefix.length + 1))));
  if (containers.length !== 1) throw new Error('ISOLATION_GUARD_TARGET_PROJECT');
  const tabs = nodes.filter(node => node.parent === containers[0] && /^tab (?:\(selected\)|\(settable, integer\)) .+, Value: [01]$/.test(node.text));
  if (tabs.length !== 1) throw new Error('ISOLATION_GUARD_TARGET_PROJECT');
  if (!tabs[0].text.endsWith('Value: 1')) await app.click(tabs[0].index);
  const selectedText = await app.getAXState({ disableDiffing: true, emit: false });
  return inspectIsolatedProjectSnapshot(selectedText, expected);
}

async function typeGuardedIsolatedText(app, manifest, exactFocusedControlText, text) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.typeText !== 'function') throw new Error('ISOLATION_GUARD_APP');
  if (typeof text !== 'string' || !/^(?:text field|text entry area) \(settable\) .+/.test(exactFocusedControlText)) throw new Error('ISOLATION_GUARD_EDITABLE_CONTROL');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const freshText = await app.getAXState({ disableDiffing: true, emit: false });
  const checked = inspectIsolatedBusinessTarget(freshText, expected, exactFocusedControlText);
  requireIsolatedFocus(freshText, checked.controlIndex, exactFocusedControlText);
  return await app.typeText(text);
}

async function readGuardedIsolatedEntryState(app, manifest) {
  if (!app || typeof app.getAXState !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  return inspectIsolatedProjectSnapshot(await app.getAXState({ disableDiffing: true, emit: false }), expected);
}

async function closeGuardedIsolatedEntry(app, manifest) {
  if (!app || typeof app.click !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const checked = await readGuardedIsolatedEntryState(app, manifest);
  if (checked.contentState === 'closed') throw new Error('ISOLATION_GUARD_ENTRY_NOT_OPEN');
  return await app.click(checked.workbenchIndex);
}

async function readGuardedIsolatedEntryClosed(app, manifest) {
  const checked = await readGuardedIsolatedEntryState(app, manifest);
  if (checked.contentState !== 'closed') throw new Error('ISOLATION_GUARD_CLOSE_UNCONFIRMED');
  return checked;
}

async function retryGuardedIsolatedEntry(app, manifest) {
  if (!app || typeof app.click !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const checked = await readGuardedIsolatedEntryState(app, manifest);
  if (checked.contentState !== 'failed') throw new Error('ISOLATION_GUARD_RETRY_STATE');
  if (checked.hostAxCompatibility) requireIsolatedControlledFailure(checked, true);
  return await app.click(checked.retryIndex);
}

const isolatedValueReceipts = new WeakSet();
function inspectIsolatedValueTarget(axText, manifest, controlPrefix, value) {
  const checked = inspectIsolatedBusinessTarget(axText, manifest, controlPrefix + ', Value: ' + value);
  const nodes = parseIsolatedAxNodes(axText);
  const root = nodes.find(node => node.index === checked.contentIndex);
  const matches = nodes.filter(node => {
    const field = /^text (?:field|entry area)(?: \([^)]+\))? (.+), Value: /.exec(node.text);
    if (!field || field[1] !== controlPrefix.replace(/^text (?:field|entry area) \(settable\) /, '')) return false;
    for (let parent = node.parent; parent; parent = parent.parent) if (parent === root) return true;
    return false;
  });
  if (matches.length !== 1) throw new Error('ISOLATION_GUARD_UNIQUE_VALUE_FIELD');
  return checked;
}

async function setGuardedIsolatedValue(app, manifest, exactFocusedControlText, value) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.setValue !== 'function') throw new Error('ISOLATION_GUARD_APP');
  if (typeof exactFocusedControlText !== 'string' || typeof value !== 'string' || /[\r\n]/.test(value)) throw new Error('ISOLATION_GUARD_VALUE_FORMAT');
  const match = /^(text (?:field|entry area) \(settable\) .+), Value: (.+)$/.exec(exactFocusedControlText);
  if (!match || /[\r\n]/.test(exactFocusedControlText) || match[1].includes(', Value: ')) throw new Error('ISOLATION_GUARD_EDITABLE_CONTROL');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const freshText = await app.getAXState({ disableDiffing: true, emit: false });
  const checked = inspectIsolatedValueTarget(freshText, expected, match[1], match[2]);
  requireIsolatedFocus(freshText, checked.controlIndex, exactFocusedControlText);
  await app.setValue(checked.controlIndex, value);
  const receipt = Object.freeze({ ...expected, controlPrefix: match[1], value });
  isolatedValueReceipts.add(receipt);
  return receipt;
}

async function readGuardedIsolatedValue(app, manifest, receipt) {
  if (!app || typeof app.getAXState !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  if (!receipt || !isolatedValueReceipts.has(receipt) || receipt.projectRoot !== expected.projectRoot || receipt.projectId !== expected.projectId || receipt.port !== expected.port) throw new Error('ISOLATION_GUARD_VALUE_RECEIPT');
  const checked = inspectIsolatedValueTarget(await app.getAXState({ disableDiffing: true, emit: false }), expected, receipt.controlPrefix, receipt.value);
  return Object.freeze({ ...checked, controlPrefix: receipt.controlPrefix, value: receipt.value, confirmed: true });
}

const isolatedReloadReceipts = new WeakSet();
const isolatedReloadLanguages = [
  ['当前项目 · 渠道运营工作台', '重新载入页面', '页面已重新载入'],
  ['Current project · Channel Workbench', 'Reload page', 'Page reloaded'],
  ['現在のプロジェクト · チャネル運用ワークスペース', 'ページを再読み込み', 'ページを再読み込みしました'],
  ['Aktuelles Projekt · Kanal-Arbeitsbereich', 'Seite neu laden', 'Seite neu geladen']
];
function inspectIsolatedReload(axText, manifest, selectedControls) {
  const checked = inspectIsolatedProjectSnapshot(axText, manifest);
  if (!checked.contentLoaded) throw new Error('ISOLATION_GUARD_CONTENT_REQUIRED');
  if (!Array.isArray(selectedControls) || selectedControls.length > 8 || new Set(selectedControls).size !== selectedControls.length) throw new Error('ISOLATION_GUARD_RELOAD_SELECTION');
  const nodes = parseIsolatedAxNodes(axText);
  const root = nodes.find(node => node.index === checked.contentIndex);
  const descendants = nodes.filter(node => {
    for (let parent = node.parent; parent; parent = parent.parent) if (parent === root) return true;
    return false;
  });
  const language = isolatedReloadLanguages.find(([title]) => root.text.startsWith('HTML content ' + title + ', URL: '));
  if (!language) throw new Error('ISOLATION_GUARD_RELOAD_LANGUAGE');
  for (const control of selectedControls) {
    if (typeof control !== 'string' || !/^(?:tab|radio button|pop up button) \(selected\) .+$/.test(control) || descendants.filter(node => node.text === control).length !== 1) throw new Error('ISOLATION_GUARD_RELOAD_SELECTION');
  }
  const target = inspectIsolatedBusinessTarget(axText, manifest, 'button ' + language[1]);
  const status = descendants.filter(node => node.text.startsWith('text ') && node.text.slice(5).split(' · ').includes(language[2]));
  if (status.length > 1) throw new Error('ISOLATION_GUARD_RELOAD_STATUS');
  return { ...target, language: language[0], reloaded: status.length === 1 };
}
async function reloadGuardedIsolatedPage(app, manifest, selectedControls = []) {
  if (!app || typeof app.getAXState !== 'function' || typeof app.click !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const expected = Object.freeze(validateIsolatedManifest(manifest));
  const checked = inspectIsolatedReload(await app.getAXState({ disableDiffing: true, emit: false }), expected, selectedControls);
  if (checked.reloaded) throw new Error('ISOLATION_GUARD_RELOAD_OLD_STATUS');
  await app.click(checked.controlIndex);
  const receipt = Object.freeze({ ...expected, language: checked.language, page: checked.page, selectedControls: Object.freeze([...selectedControls]) });
  isolatedReloadReceipts.add(receipt);
  return receipt;
}
async function readGuardedIsolatedPageReload(app, manifest, receipt) {
  if (!app || typeof app.getAXState !== 'function') throw new Error('ISOLATION_GUARD_APP');
  const expected = validateIsolatedManifest(manifest);
  if (!receipt || !isolatedReloadReceipts.has(receipt)) throw new Error('ISOLATION_GUARD_RELOAD_RECEIPT');
  isolatedReloadReceipts.delete(receipt);
  if (['projectRoot', 'projectId', 'port'].some(key => receipt[key] !== expected[key])) throw new Error('ISOLATION_GUARD_RELOAD_RECEIPT');
  const checked = inspectIsolatedReload(await app.getAXState({ disableDiffing: true, emit: false }), expected, receipt.selectedControls);
  if (!checked.reloaded || checked.language !== receipt.language || checked.page !== receipt.page) throw new Error('ISOLATION_GUARD_RELOAD_UNCONFIRMED');
  return Object.freeze({ ...checked, confirmed: true });
}
