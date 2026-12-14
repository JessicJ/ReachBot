---
canonical_design: ../../domore-channel-operations.md
content_role: supporting_specification
---

# Historical Three-Page Interface Specification

This supporting specification belongs to the [historical channel design](../../domore-channel-operations.md). The [four-tab design](../../domore-channel-operations-v2.md) owns the current UI. These static prototypes describe historical design and configuration contracts. They do not establish persistence, restart, entry loading or complete application acceptance. Their original asset provenance is recorded in `provenance.json`.

## Visual and keyboard rules

Use a light desktop theme with system fonts and tabular numerals. Historical colors are warm canvas `#F5F4EF`, white cards, primary text `#18181B`, secondary `#52525B`, blue focus/actions `#0066CC`, green `#15803D`, warning `#A16207` and danger `#DC2626`. Maintain AA contrast. Use local inline monochrome SVG without remote requests.

Desktop examples use 1280×900, a 60px topbar, 1120px maximum content width and 22px/32px outer spacing. Narrow examples use 390×844, 16px margins, one-column flow and no horizontal overflow. Desktop h1 is 24/32px, section titles 15/22px and body 13.5/21px. Narrow h1 is 20/28px and body 14/21px. Standard desktop buttons are 36px high, fields 38px. Narrow controls are 42px high. Use 10px control corners and 16px desktop or 14px narrow card corners.

Overview orders status and primary action, four KPIs, then actions and latest report alongside replies and budgets. Settings pairs grouped fields with an explicit changes review. Records groups reports, submissions, replies, materials, markets and collapsed history. The current four-tab design replaces these positions.

Maintain natural DOM focus order without positive tabindex or conflicting visual reordering. Use a 2px visible outline with 2px offset and a 4px focus shadow. Keep at least 8px clear beyond the focus ring. Configure scroll padding/margins to account for fixed headers. Preserve native time/date subfields and their picker focus. Errors announce an alert and focus the first invalid field, using `aria-invalid` and `aria-describedby`. Conflicts focus the baseline reread action. Details keep focus on their summary. Switching views focuses the new main heading or region.

## Configuration contract

`schemaVersion` is fixed to integer `1` and stays outside ordinary product text. The configuration key set must match `defaults()` exactly. Reject unknown or missing fields.

| Field | Default | Validation |
| --- | --- | --- |
| `markets` | `["DE", "GB"]` | 1–20 unique two-letter uppercase codes |
| `time` | `10:00` | HH:mm from 00:00 to 23:59 |
| `timezone` | Current machine runtime zone | At most 80 characters, accepted by `Intl.DateTimeFormat`, including accepted aliases and UTC |
| `dailyDeliveries` | 3 | Integer 1–100 |
| `runCalls` | 20 | Integer 1–1000 |
| `dailyCalls` | 20 | Integer 1–1000 |
| `searchRequests` | 12 | Integer 1–1000 |
| `searchSeconds` | 900 | Integer 1–86400 seconds |
| `reportLocation` | `home` | `home` or `history` |
| `confirmed` | false | Strict boolean |

Timezone editing accepts the full runtime-supported set, UTC, valid stored aliases and custom accepted values. Preserve the exact stored value without silent canonicalization. Ordinary interface copy uses localized human-readable timezone names. Review exact old and new values before saving, including custom or alias values.

Save only after an explicit field-by-field change review. Running-state edits are refused transactionally (`CONFIG_RUNNING`). Submit `{ config, expectedVersion }`. A revision conflict (`CONFIG_CONFLICT`) keeps all input and requires an explicit latest-baseline read and renewed comparison. Never overwrite automatically. Schema-10 revision triggers refuse unversioned legacy writes. Saves and restarts keep execution off and preserve consumed budgets and eligibility history.

## Display states and recovery

| State | Required behavior |
| --- | --- |
| Configuration unconfirmed | Explain prerequisites and link to settings, without enabling execution |
| Successfully read empty data | Identify a confirmed empty project |
| Read failure without cache | Display unknown values and an explicit read retry |
| Stale trusted data | Keep only the same project's snapshot, show age and failure, disable writes |
| Save failure | Keep all input and identify actionable field errors |
| Running | Lock configuration editing and offer Stop |
| Service start failure | Explain the recoverable cause and offer retry without touching unrelated services |
| Concurrent revision conflict | Keep input and explicitly reread the baseline |

Project switches clear previous snapshots. Unknown results never become zero. Incomplete polling cannot establish zero replies. Historical reports retain their own immutable content and scope.

## Reads, explicit actions and safety

`GET /api/channel-state` and legacy display GET routes share one project-bound `Store.readTransaction()` snapshot. They do not invoke authorization callbacks or business gates. Opening, switching views and refreshing never search, poll mail, write a pitch, send, generate a report or change switches.

Configuration save, enable/stop/recovery, schedule bind/check, report generation, reviewed-material import, controlled submission/receipt verification, thread polling, one follow-up and controlled discovery/writing/disposition require explicit actions. The canonical business design and component implementation guides own their prerequisites and durable gates. History selection is read-only. Reports append immutable snapshots. Materials import uses a reviewed snapshot without silent network collection. Controlled requests require explicitly bound loopback services. Live sending remains disabled.

Bind all state and mutations to the same project. Preserve Host, same-origin, CSRF, fixed field allowlists and request-size checks. Render external text as plain text. Show actionable localized errors without credentials, raw exceptions, paths or internal identifiers. Display dates in the viewing machine's locale and budget-day boundaries in the confirmed operating timezone. Independent UI, entry and full-version acceptance retain their own evidence requirements.
