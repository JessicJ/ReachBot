# Four-Tab Workbench Design Handoff

The canonical [workbench design](../../domore-channel-operations-v2.md) owns product decisions and the Phase 1 contract. This prototype uses zero-dependency native ES modules. Preview fixtures in `core/mock-data.js` belong only to the design preview and never ship as production business data.

## Modules

`index.html`, `styles.css` and a thin `app.js` define the shell. `core/adapter.js` connects backend state and actions. `core/i18n.js` translates the UI. Shared custom-select, modal and primitive components live under `components/`. The topbar and four views live under `views/`. Production also includes `components/page-reload.js` for the current business document.

Pure UI changes belong in public views, components, translations, styles and HTML. Cross-view coordination belongs in `app.js`. Backend adaptation belongs in `core/adapter.js`. Production integration also requires asynchronous view handling, keyboard controls and the static-resource registry. The prototype's earlier adapter-only suggestion does not override the canonical Phase 1 contract. UI work cannot silently change backend state or SQLite schemas.

## Product decisions

- Inbox & Tasks shows replies/notices, attention items, submissions and system receipts. Use a compact channel filter and country/region-only blue tags. Keep full concise summaries and avoid duplicate reply summaries.
- Schedules separates channel switches and schedules from daily results. Hide machine IDs, collapse search progress and group uncreated channels below existing tasks.
- Product & Assets holds reviewed official facts and reusable media.
- Settings contains project facts, mailbox/sending mode, language and operating timezone. Engineering limits, historical deliveries and the 95-item catalog stay outside ordinary settings.

Channel categories describe distribution mechanisms. Product domain and audience drive targeting. Offer a library candidate only when verified format and dimensions match. Manual forms may use copyable fields, required assets and an official-page link. Backend-dependent upload, task creation and submission archiving stay visibly limited until implemented.

Support English, Simplified Chinese, Japanese and German for native UI. Preserve original editor mail and target-language outreach. Browser storage retains project-scoped UI preferences only. Business state, credentials, drafts and CSRF never enter browser storage.

## Integration

| Action | Contract |
| --- | --- |
| Initial load and read-only refresh | `GET /api/channel-state` |
| Import reviewed website facts | `POST /api/materials/import` |
| Save current supported settings | `POST /api/config` with config, expected revision and CSRF |
| Existing media control and schedule checks | Existing run-control and schedule POST routes |
| Recheck missing material / disposition | Existing writing and editorial-ledger routes |
| Multi-channel task editing | Phase 2 backend extension |
| Manual submission archives | Phase 2 backend extension |
| Private local media storage | Phase 2 backend extension |
| Multi-product metadata | Phase 2 backend extension |

Serve every public module through the fixed registry in `src/config.mjs`, include it in the build manifest and verify resource integrity. Keep strict CSP, loopback Host, same-origin and CSRF checks. Production code reads the original ledger and shows success only after the write and matching-project readback succeed. Real mailbox authorization and live sending remain separate, with live sending disabled.
