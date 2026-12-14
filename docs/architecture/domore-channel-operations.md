---
status: converged
owner: project
last_reviewed: 2026-12-02
design_doc_id: requirement-f2a10537
converged_at: 2026-12-01T14:15:17.714Z
canonical_code:
  - docs/architecture/assets/channel-operations/overview-wide.html
  - docs/architecture/assets/channel-operations/overview-narrow.html
  - docs/architecture/assets/channel-operations/settings-wide.html
  - docs/architecture/assets/channel-operations/settings-narrow.html
  - docs/architecture/assets/channel-operations/records-wide.html
  - docs/architecture/assets/channel-operations/records-narrow.html
  - docs/architecture/assets/channel-operations/states.html
  - components/app/src/config.mjs
  - components/app/src/server.mjs
---

# Channel Operations — Historical Three-Page Design

The approved four-tab workbench supersedes this earlier Overview, Settings and Records layout. [Current workbench design](domore-channel-operations-v2.md) owns the interface, adapter boundary and workbench acceptance. [Project entry and local service](domore-channel-entry.md) owns the MAH entry. [Editorial outreach](domore-editorial-submission.md) owns business rules, the SQLite ledger, budgets, historical evidence and disabled live sending.

This document and its static assets retain design context. Its converged metadata describes that historical design and grants no acceptance to the four-tab implementation. Independent verification of failed drafts, configuration revisions, restart readback, read-only access, project isolation, historical accuracy, responsive layout and keyboard behavior remains required under the current plan. Entry verification and complete development-version acceptance remain separate.

## Historical design assets

| Page | Desktop | Narrow |
| --- | --- | --- |
| Overview | [Desktop](assets/channel-operations/overview-wide.html) | [Narrow](assets/channel-operations/overview-narrow.html) |
| Settings | [Desktop](assets/channel-operations/settings-wide.html) | [Narrow](assets/channel-operations/settings-narrow.html) |
| Records | [Desktop](assets/channel-operations/records-wide.html) | [Narrow](assets/channel-operations/records-narrow.html) |

[State examples](assets/channel-operations/states.html), [supporting specification](assets/channel-operations/specification.md) and [provenance](assets/channel-operations/provenance.json) accompany the prototypes. Their text, values and interactions are examples, without evidence of application persistence or live operation. Provenance describes the original assets, whose bytes are preserved separately from this English documentation revision.

## Retained implementation contracts

The single `app` component reads `GET /api/channel-state` and the older display GET routes through `channelState()` in a single `Store.readTransaction()`. Reads verify `project_binding` and perform no authorization callback or business action. Configuration writes use `POST /api/config` with `{ config, expectedVersion }`. `Store.saveConfigState()` rejects running-state edits (`CONFIG_RUNNING`) and stale revisions (`CONFIG_CONFLICT`) inside `BEGIN IMMEDIATE`. Schema 10 introduced project binding, `config_revision` and triggers protecting against unversioned legacy writers.

The [component implementation guide](../../components/app/docs/channel-operations.md) owns executable details. Configuration saves and service restarts never grant execution or reset consumed budgets. Project entries require explicit project ownership, service readiness and process-safe reuse. An unknown database owner is refused. Loopback Host, same-origin, CSRF and CSP protections remain mandatory. Entry registration alone does not prove successful embedded-page loading.
