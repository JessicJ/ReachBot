---
status: draft
owner: project
last_reviewed: 2026-12-12
design_doc_id: requirement-5c04f405
---

# ReachBot Four-Tab Workbench

This design owns the current information architecture, component boundaries, UI adapter and staged acceptance. It supersedes the historical three-page layout and its engineering-detail panel. [Editorial outreach](domore-editorial-submission.md) continues to own all business rules, the single SQLite ledger, the 95-item catalog, historical evidence and live-mail authorization. [Project entry](domore-channel-entry.md) owns local service preparation and MAH integration.

## Product structure

Use a light desktop canvas (`#F8F9FA`), white surfaces, brand blue (`#0A66E6`), running green (`#15803D`) and dark primary actions (`#111827`). Four top-level tabs separate daily results from scheduling.

- **Inbox & Tasks (`inbox`)** shows replies and notices, items needing attention, submissions and system receipts, with a compact channel filter. Blue pill labels identify country or region only. Status uses plain text. Keep list summaries complete and avoid duplicate reply-summary panels. Offer library selection for missing assets only when verified matching candidates exist. Otherwise offer direct upload. Manual forms use a copyable field kit, matching assets, an official-page link and explicit submission recording when that backend capability is available. Saved daily reports display their own immutable snapshot. Failed or pending attempts never borrow another report's body.
- **Schedules (`tasks`)** groups Media & Columns, Directories & Listings, and App Stores & Software Catalogs. Product domain and audience drive targeting. Each channel has its own schedule and switch when implemented. Collapse search progress by default and place uncreated channels in an add-on area. Hide machine schedule IDs. Counts come from the current business date in the single ledger. Reservations are distinct from accepted submissions, and incomplete polling cannot display zero replies.
- **Product & Assets (`assets`)** shows reviewed official product facts and reusable media. Keep full source text in collapsed details. A source excerpt or file path cannot substitute for a product summary.
- **Settings (`settings`)** contains project identity and audience, website and signature, mailbox and sending mode, interface language and default operating timezone. Engineering budgets, model-call limits, historical deliveries and the 95-item checklist stay outside ordinary settings.

## Languages, refresh and accessibility

Support `zh-CN`, `en`, `ja` and `de` throughout native interface elements. Preserve editor emails, target-language pitches and form values in their original language. Project-scoped browser storage and URL hashes retain UI preferences only. Business state, drafts and CSRF never enter browser storage.

A read-only state refresh and a real page reload are separate actions. Reload uses the current document's `location.reload()`. Confirm completion only after a genuine Navigation Timing reload and trusted business-state readback. Unsaved drafts require an accessible confirmation. Cancel, close and Escape preserve the draft and restore focus. Writes and their readback disable reload. Recheck identity, generation, URL and active view before acting. Dialogs make the complete background inert.

Use the shared floating custom-select component. Preserve semantic focus and expansion after redraw, filtering, language changes and detail selection within the same project and view. Keep continuous forward and backward keyboard order and visible focus. Stale callbacks cannot focus or mutate a new project or view. Store expansion only in memory.

Opening, switching tabs and refreshing perform read-only reads. They trigger no search, mailbox polling, writing or sending. Preserve loopback Host, same-origin, CSRF and strict CSP protections.

## Modules and ownership

The native ES-module UI lives in `components/app/public/`. `app.js` coordinates views. `core/adapter.js` owns backend calls and state adaptation. `core/i18n.js` owns UI translations. Shared primitives live in `components/`, views in `views/`, and page reload uses `components/page-reload.js`.

Pure UI changes stay in views, components, translations, styles and HTML. Cross-view coordination belongs in `app.js`. Backend integration belongs in the adapter. Changes to public modules also update the immutable resource registry in `src/config.mjs` and its independent tests. UI-only work changes no SQLite schema or unrelated backend business rules. The [prototype handoff](assets/channel-operations-v2/HANDOFF.md) provides design context. Production contains no preview mock data.

## Phase 1 contract

Use `GET /api/channel-state` and existing configuration, reviewed-material import, control, scheduling, missing-material recovery and disposition POST routes. Show success only after the server write and matching-project readback succeed. Preserve drafts on ordinary failures and revision conflicts. Merge edited timezone and confirmation values into the full configuration with its expected version. Preserve hidden fields. Project name, audience, website and signature remain read-only until Phase 2.

Website import loads an already reviewed snapshot. It performs no live crawl. Media scheduling consumes the existing run-control capability projection. Distinguish supported environment, confirmed configuration, persistent switch, current execution, required reopening, recovery barrier and another owner. A default instance has no controlled execution environment. Live sending remains disabled. Read-only capability checks inspect configured loopback structure without resolving credentials or making network requests. Authorization is verified at explicit execution.

Explain unavailable actions and the next meaningful step. Recovery must finish before new work. Another active owner retains execution rights. Schedule checks keep due-time and daily uniqueness rules. Unknown binding or execution results remain unverified. Never replay a write after an uncertain response. Fresh matching-context readback must establish that execution did not start before suggesting retry. Missing responses can represent an in-flight request even when no record is visible yet.

The adapter distinguishes configuration, stopped/recovery, unsupported environment, permission, conflict, validation, budget and temporary failures. Show localized actionable messages without raw errors, paths or internal identifiers. A project mismatch clears business caches, baselines, revisions, timestamps, selections, drafts and temporary UI containing old data, and invalidates stale callbacks. Only a valid matching-identity read restores trust. Ordinary stale reads preserve the last same-project snapshot, mark it stale and disable writes.

Multi-channel task editing, local media storage, manual-submission archives and multi-product metadata belong to Phase 2. Missing-material recovery rechecks a real draft and does not mean delivery. Disposition uses explicit round and editorial IDs. Reply summaries cannot substitute for original emails. Asset candidates require verified format and dimensions, with unknown properties excluded and remote images never loaded automatically.

## Delivery and acceptance boundaries

Phase 1 covers the four-tab UI and existing API integration. Entry preparation and service reuse are a separate acceptance path, followed by complete development-version real-use acceptance. Phase 2 adds durable channel schedules, manual-form archives, private external media storage and multi-product domain metadata through the same adapter.

Historical controlled test and browser results retain their own version and scope. They grant no acceptance to a later version, live mailbox or unfinished stage. The design remains draft. Narrow-screen development was paused on 2026-12-04. Defect `1865fa37-1662-417c-9aa1-ece56f026dc7` remains unresolved. Resume that work only on an explicit request and retain its multilingual, responsive and keyboard acceptance requirements.
