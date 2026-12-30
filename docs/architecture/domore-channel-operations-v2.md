---
status: draft
owner: project
last_reviewed: 2026-12-22
design_doc_id: requirement-5c04f405
---

# ReachBot Four-Tab Workbench

This design owns the current information architecture, component boundaries, UI adapter and staged acceptance. It supersedes the historical three-page layout and its engineering-detail panel. [Editorial outreach](domore-editorial-submission.md) continues to own all business rules, the single SQLite ledger, the 95-item catalog, historical evidence and live-mail authorization. [Project entry](domore-channel-entry.md) owns local service preparation and MAH integration.

## Product structure

Use a light desktop canvas (`#F8F9FA`), white surfaces, brand blue (`#0A66E6`), running green (`#15803D`) and dark primary actions (`#111827`). Four top-level tabs separate daily results from scheduling.

- **Inbox & Tasks (`inbox`)** shows replies and notices, items needing attention, submissions and system receipts, with a compact channel filter. Blue pill labels identify country or region only. Status uses plain text. Keep list summaries complete and avoid duplicate reply-summary panels. Offer library selection for missing assets only when verified matching candidates exist. Otherwise offer direct upload. Manual forms use a copyable field kit, matching assets, an official-page link and explicit submission recording when that backend capability is available. Saved daily reports display their own immutable snapshot. Failed or pending attempts never borrow another report's body.
- **Schedules (`tasks`)** groups Media & Columns, Directories & Listings, and App Stores & Software Catalogs. Product domain and audience drive targeting. Each channel has its own schedule and switch when implemented. Collapse search progress by default and place uncreated channels in an add-on area. Hide machine schedule IDs. Counts come from the current business date in the single ledger. Reservations are distinct from accepted submissions, and incomplete polling cannot display zero replies.
- **Product & Assets (`assets`)** shows reviewed official product facts and reusable media. Keep full source text in collapsed details. A source excerpt or file path cannot substitute for a product summary.
- **Settings (`settings`)** groups per-product Automatic Promotion, its individual automation steps, Gmail access and sending, operating limits, and interface language. Daily and per-round call limits range from 1 to 1000. Usage remains recorded when a limit changes. Detailed controls expand on demand. Historical deliveries and the 95-item checklist stay outside ordinary settings.

## Languages, refresh and accessibility

Support `zh-CN`, `en`, `ja` and `de` throughout native interface elements. Preserve editor emails, target-language pitches and form values in their original language. Project-scoped browser storage and URL hashes retain UI preferences only. Business state, drafts and CSRF never enter browser storage.

A read-only state refresh and a real page reload are separate actions. Reload uses the current document's `location.reload()`. Confirm completion only after a genuine Navigation Timing reload and trusted business-state readback. Unsaved drafts require an accessible confirmation. Cancel, close and Escape preserve the draft and restore focus. Writes and their readback disable reload. Recheck identity, generation, URL and active view before acting. Dialogs make the complete background inert.

Use the shared floating custom-select component. Preserve semantic focus and expansion after redraw, filtering, language changes and detail selection within the same project and view. Keep continuous forward and backward keyboard order and visible focus. Stale callbacks cannot focus or mutate a new project or view. Store expansion only in memory.

Opening, switching tabs and refreshing perform read-only reads. They trigger no search, mailbox polling, writing or sending. Preserve loopback Host, same-origin, CSRF and strict CSP protections. Explicit external-link clicks use the same-origin, CSRF-protected `POST /api/open-external` endpoint to request the system browser. URL validation rejects non-HTTP(S) schemes, embedded credentials, IP literals, localhost and named local suffixes. This URL check does not resolve DNS. A browser fallback and copy-link guidance remain available when the opener fails.

## Modules and ownership

The native ES-module UI lives in `components/app/public/`. `app.js` coordinates views. `core/adapter.js` owns backend calls and state adaptation. `core/i18n.js` owns UI translations. Shared primitives live in `components/`, views in `views/`, and page reload uses `components/page-reload.js`.

Pure UI changes stay in views, components, translations, styles and HTML. Cross-view coordination belongs in `app.js`. Backend integration belongs in the adapter. Changes to public modules also update the immutable resource registry in `src/config.mjs` and its independent tests. UI-only work changes no SQLite schema or unrelated backend business rules. The [prototype handoff](assets/channel-operations-v2/HANDOFF.md) provides design context. Production contains no preview mock data.

## Historical Phase 1 contract

Use `GET /api/channel-state` and existing configuration, reviewed-material import, control, scheduling, missing-material recovery and disposition POST routes. Show success only after the server write and matching-project readback succeed. Preserve drafts on ordinary failures and revision conflicts. Merge edited timezone and confirmation values into the full configuration with its expected version. Preserve hidden fields. Project name, audience, website and signature remain read-only until Phase 2.

Website import loads an already reviewed snapshot. It performs no live crawl. Media scheduling consumes the existing run-control capability projection. Distinguish supported environment, confirmed configuration, persistent switch, current execution, required reopening, recovery barrier and another owner. A default instance has no controlled execution environment. Live sending remains disabled. Read-only capability checks inspect configured loopback structure without resolving credentials or making network requests. Authorization is verified at explicit execution.

Explain unavailable actions and the next meaningful step. Recovery must finish before new work. Another active owner retains execution rights. Schedule checks keep due-time and daily uniqueness rules. Unknown binding or execution results remain unverified. Never replay a write after an uncertain response. Fresh matching-context readback must establish that execution did not start before suggesting retry. Missing responses can represent an in-flight request even when no record is visible yet.

The adapter distinguishes configuration, stopped/recovery, unsupported environment, permission, conflict, validation, budget and temporary failures. Show localized actionable messages without raw errors, paths or internal identifiers. A project mismatch clears business caches, baselines, revisions, timestamps, selections, drafts and temporary UI containing old data, and invalidates stale callbacks. Only a valid matching-identity read restores trust. Ordinary stale reads preserve the last same-project snapshot, mark it stale and disable writes.

Multi-channel task editing, local media storage, manual-submission archives and multi-product metadata belong to Phase 2. Missing-material recovery rechecks a real draft and does not mean delivery. Disposition uses explicit round and editorial IDs. Reply summaries cannot substitute for original emails. Asset candidates require verified format and dimensions, with unknown properties excluded and remote images never loaded automatically.

## Delivery and acceptance boundaries

Phase 1 covers the four-tab UI and existing API integration. Entry preparation and service reuse are a separate acceptance path, followed by complete development-version real-use acceptance. Phase 2 adds durable channel schedules, manual-form archives, private external media storage and multi-product domain metadata through the same adapter.

Historical controlled test and browser results retain their own version and scope. They grant no acceptance to a later version, live mailbox or unfinished stage. The design remains draft. The current product scope is desktop wide-screen use. Mobile and narrow-screen adaptation are outside that scope. Desktop keyboard, multilingual and independent real-use acceptance remain required.

## Current product capabilities

The current backend extends the historical Phase 1 contract. A product directory selects a separate SQLite database for each additional product while retaining the original default-product ledger. Product metadata, library revisions, candidate records and write tokens remain product-bound. The top menu creates or switches products. Product details are edited through Settings. Writes validate the saved revision and use a same-product readback before reporting success.

Each product can collect its saved public website and prepare a reviewed product profile through MAH. Collection validates and pins public network addresses on every hop, uses bounded static HTML, and executes no page scripts. Confirmed profiles supply facts and reusable copy. Collection, AI preparation and confirmation have separate states. Existing edits and confirmed versions survive failed or stale results. Uploaded images and videos live in private external storage. Multi-selection, usage labels and preferred assets are saved per product. Preferred assets are never attached without selection. Each file is limited to 20 MiB, and a first email accepts at most ten attachments totaling 20 MiB.

Discovery plans target selected, automatic or mixed markets. Public news, community sources and the platform catalog produce leads. Evidence-based channel verification records entry type, cost, login requirements and freshness. Recommendation scores compare fit and never predict acceptance. A confirmed profile lets discovery continue into draft preparation and independent review. Automatic preparation excludes paid channels, respects its per-round cap and call budget, and can revise once after a blocking or low-scoring review. Manual single-channel writing and review remain distinct from the daily automation allowance. Drafts bind product, profile, channel evidence, target language and revision. New evidence or edits invalidate stale review and authorization.

MAH owns the timing of daily website synchronization and discovery. Each product has one schedule per enabled step under Automatic Promotion. The website default is 09:00 local time, with a configurable time. Discovery plans the markets and advances the next trigger to the earliest due market. The service verifies successful task receipts and claims each once using saved local settings. Startup considers only the newest valid receipt of each type. Closing the page leaves the service running. A stopped service checks receipts after restarting. Scheduling grants no permission to send mail. Legacy plans retain their saved time semantics until explicitly updated. Market-local daily claims prevent repeated execution across restarts and clock changes.

Real Gmail access is a separate product-bound capability, documented in the app's `docs/gmail.md`. Manual authorization names exact reviewed drafts and a sender account, with at most ten messages in a batch and scheduling within the next 24 hours. Automatic Promotion persists across restart only when explicitly enabled. Automatic sending requires eligible, recently verified non-paid channels, no login or intake closure, a same-domain editorial address, independent review without blockers and a score of at least 75, no duplicate or opt-out, and available daily quota. Account changes, denied keychain access, disconnected Gmail, pending website-profile confirmation or changed draft evidence stop new automatic sends. Unknown transport results permit receipt checks only. Forms remain a manual website action.

Custom distribution-task records for media, directories and software catalogs are persisted with strict field validation, revision checks and operation locking. These records do not grant transport permission. Manual-form archives preserve the supplied public receipt link and note without rewriting immutable submission history. Archiving a real candidate updates its submitted status in the same transaction and prevents duplicate archives.

Interface language can follow the system or be selected independently of the pitch language. New mail schedules use the target market's local time and a verified location when available, with a market-region default otherwise. The server fixes the displayed confirmation to an absolute execution instant. The existing ledger timezone remains authoritative for budgets and historical reports. Saved reports continue to display their own immutable snapshots. Unknown results, reservations and incomplete polling remain visibly distinct from completed delivery and zero replies.
