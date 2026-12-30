---
status: converged
owner: project
last_reviewed: 2026-12-15
design_doc_id: domore-channel-entry
converged_at: 2026-12-07T06:51:07.880Z
canonical_code:
  - components/app/scripts/project-entry.mjs
  - components/app/scripts/project-entry-host.mjs
  - components/app/src/config.mjs
  - components/app/src/server.mjs
  - components/app/public/core/adapter.js
  - components/app/test/project-entry.test.mjs
  - components/app/test/channel-operations.test.mjs
  - components/app/test/channel-old-writer.test.mjs
---

# ReachBot Project Entry and Local Service

This design owns the MAH project entry, service preparation and reuse, private project data and isolated entry verification. [Workbench design](domore-channel-operations-v2.md) owns the four-tab UI. [Editorial outreach](domore-editorial-submission.md) owns business rules and mailbox authorization. Entry acceptance does not grant responsive-layout or complete workbench acceptance.

## Project entry

The public entry belongs to component `app`. Register and read it back through MAH's public project-entry writer. Use an allowed executable and argument array, `open_mode: internal`, `launch_mode: foreground`, and a fixed loopback content URL containing the descriptor's `project_id`. The helper runs `npm --prefix <app> run project-entry -- --project-root <projectRoot> --port <port>` or the same script through a confirmed compatible Node runtime. Confirm that runtime independently.

`components/app/scripts/project-entry.mjs` prepares or reuses the service, confirms readiness, then exits. It never opens a system browser. A port conflict fails instead of choosing another address. Command success and actual embedded-page loading require separate evidence.

## Lifecycle and reuse

The helper validates the descriptor's project ID and the real `app` path. A SQLite exclusive transaction in `coordination.sqlite` serializes preparation across processes. The operating system releases the transaction after process exit or failure. Timeouts never authorize deletion of a live lock.

Compare `/__project-entry` with version-1 `service.json` and the current configuration. Instance ID, PID, project ID, real project root, port and source digest must agree. Same-version reuse requires the current source digest. Each running host freezes its public resource bytes at startup. If source changes, recheck registration, live identity, read-only state across all products, absence of active business work and operating-system process ownership before replacement. Send one SIGTERM only to the verified old host, wait for normal exit and an available port, then restart at the same address with the same database. Refuse an unverifiable owner or timeout. Never force-kill an unrelated service.

`components/app/src/config.mjs` owns the immutable public-resource registry. The server and helper consume that one registry. The helper's `publicPaths` is a derived ordered projection of every registered resource. Verify each mapped response against the correct version's `public/` bytes and `frame-ancestors 'none'`. Preserve explicit path and MIME allowlists. Preparation must not import the service early, and the service must not depend on scripts.

Read `/api/channel-state` and require the matching `projectId`. New controlled starts keep `formalEnabled === false`. Reuse can preserve an existing connected and enabled Gmail session while controlled submission stays disabled. Verify the source digest over `src`, `public`, `package.json` and both entry scripts. Reused and newly started services meet the checks for their own version.

Failures return stable nonzero outcomes including `PORT_CONFLICT`, `SERVICE_MISMATCH`, `OWNER_UNVERIFIED`, `RESOURCE_NOT_READY` and `START_FAILED`. Keep unknown live processes and their data intact.

## Private project data

The default private directory is `~/.domore-submission/project-services/<project_id>/`, with mode `0700`. Tests may supply an external `--state-root`. Refuse placement inside any Git repository or unsafe symlink traversal. Each project holds its own `state.sqlite`, `coordination.sqlite`, `service.json` and `service.log`. Preserve a database only when its ownership is established. Never claim an empty database is a successful migration.

Maintain loopback Host checks, same-origin checks, CSRF, strict CSP and the existing sending authorization. Preparation, reuse and refresh perform read-only checks and grant no mailbox authorization or schedule execution. Changing project identity clears the previous business snapshot and trusted cache.

## Verification scope

Persisted entry tests cover cold start, reuse, concurrent start, exit and retry, missing dependencies, occupied ports, mismatched project or source, failed resources, separate-project configuration and reports, retained history, read-only refresh and disabled live sending. Tampering with any registered `projectId`, `projectRoot` or `sourceDigest` must refuse reuse without stopping the valid service or rewriting registration. Restoring the correct registration must permit reuse.

Real MAH evidence must identify the active application and selected project, then show the entry and loaded business document. Verify the configured URL, port, project identity, language and active tab. A URL node, process or successful entry registration alone proves no rendering. Isolated checks use dedicated services and compare business data before and after. Unknown, mixed or transitional identities stop interaction. A page reload requires the product's Reload page control and fresh same-identity readback driven by browser navigation timing. Old success messages cannot prove a new reload. Draft dialogs require their own verified interaction path. Local protocol tests, browser evidence and database reconciliation retain separate scopes.

## Source updates and active work

The source host coalesces changes and preflights a stable candidate before a separate preparer attempts replacement at the original address and database. Invalid source leaves the old host available with bounded retry backoff. Standalone builds do not monitor source. Background replacement waits for active requests, collection, AI preparation, authorization and execution in every product. Shutdown stops admission and waits for accepted work. It never replays a business write or enables Gmail.

When an explicit entry open encounters changed source and a positively identified busy host, it may reuse that host after verifying OS ownership, port, database, frozen complete resource manifest, CSP, product identity and registration again. The returned instance and digest describe the running version. Unknown identity, damaged resources, failed preflight or exit timeout cannot become successful busy reuse. An older host lacking the frozen manifest must first be upgraded while idle.

Source pages check the current service instance. After a replacement is ready, an idle page reloads while retaining product, language, tab and filters. Active reads or writes, dialogs and unsaved edits defer navigation. A save across instances refreshes same-product request credentials and retains the original edit revision checks. It never confirms or discards a draft for the user.
