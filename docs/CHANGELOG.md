# VRSTK Website — changelog

## Proposed WORK 0.7.2 / cumulative financial exports
- Extend optional financial CSV, HTML and print/PDF exports with prior and cumulative wage/reimbursement balances, excluded unfixed prior wage month count and current accrual source. Full months only; snapshots include recorded periods before report start and are not additive. No storage changes; ICS remains shift-only. Unit regression coverage.

## Proposed WORK 0.7.1 / cumulative recorded balance
- Add a read-only cumulative ledger through the selected pay month for the active profile and currency. Previous wages require fixed accrual; prior unfixed wage activity is explicitly counted as excluded. Current month uses fixed accrual or forecast, marked accordingly. Reimbursements remain independent even if gross forecast is unavailable. Signed amounts, exact integer aggregation and bounded display; no storage or backup changes. Unit and browser regression coverage.

## Proposed RC 1.0.0-rc.36 / WORK 0.7.0 compensation ledger
- Add manual reimbursable expense and reimbursement received transaction types, distinct signed reimbursement balance, and separate report columns. Existing advance/payment/deduction rows retain meaning; no automatic reclassification. Per diem can be entered manually; no statutory tax or travel calculation. Older versions do not recognize new finance types, so close old tabs before upgrading. Backup schema v1 extended with new row types. Unit and browser tests cover wage isolation and persistence.

## Proposed RC 1.0.0-rc.35 / WORK reliability audit hardening
- Normal backup export refuses a pending journal or malformed/noncanonical registry instead of exporting a potentially incomplete normalized snapshot. Recheck all included raw records before export; this is an observed consistency check, not an atomic read. Integrity audit checks each section independently even if another section contains malformed JSON, and detects observed changes between enumeration and validation. Emergency raw export remains the recovery path for blocked or damaged data.

## Proposed RC 1.0.0-rc.34 / WORK encrypted backups
- Optional local password-protected backup envelope v1: AES-256-GCM with authenticated metadata, random 128-bit salt and 96-bit IV, PBKDF2-SHA-256 (600,000 iterations), 128-bit authentication tag. Minimum 12-character export password, no persistence of passwords, explicit unlock before import preview. Existing plaintext backup format remains supported; emergency raw export and localStorage remain unencrypted. Lost password cannot be recovered. Bounded input sizes and fixed KDF parameters. Unit and browser coverage.

## Proposed RC 1.0.0-rc.33 / WORK backup transaction journal
- Extend persistent before/after journal to additive backup import and profile deletion, including registry and up to 121 changed keys. Pending journal blocks all further operations. Import retains existing staged rollback; deletion retains journal if interrupted. Coherent journals may be acknowledged; mixed backup transactions remain blocked and exportable, not replayed. Additional storage quota required before any multi-key mutation. Existing data format unchanged.

## Proposed RC 1.0.0-rc.32 / WORK integrity audit
- On-demand read-only audit of all registered profiles, registry, known storage keys, malformed JSON, invalid domain records and unregistered profile data. Reports profile and section identifiers without exposing raw contents. No automatic repair or deletion; audit detects observed changes but is not an atomic snapshot. Existing data format unchanged.

## Proposed RC 1.0.0-rc.31 / WORK validated partial rollback
- Offer explicitly confirmed rollback of mixed shift/event or settings/month-pay transactions within one profile. Validate both complete profile data candidates using existing backup validation, compare preview and raw values under exclusive writer session, retain journal on failure. No roll-forward, automatic replay or backup import/delete transaction recovery. Older non-cooperating tabs must be closed. Unit and browser regression coverage.

## Proposed RC 1.0.0-rc.30 / WORK safe journal acknowledgement
- With an exclusive writer session, allow explicitly confirmed removal of a journal whose values are entirely before or entirely after the operation. Recheck raw journal and classification; never rewrite user records. Mixed, diverged, malformed or unstable journals remain blocked and exportable. No automatic replay. Older non-cooperating tabs must be closed. Unit and browser tests cover acknowledgement and refusal.

## Proposed RC 1.0.0-rc.29 / WORK single-writer session
- Acquire an origin-wide Web Locks exclusive lease before initializing the app. Existing synchronous calendar, finance, profile and backup mutation paths are gated by the guard; a second tab or unsupported browser gets read-only persistence (view/export remain available), and can reload after closing the writer. Release on pagehide; reload restored BFCache pages. No data migration. Older versions and unrelated scripts do not honor this lease, so close all old WORK tabs before updating. This is session-level exclusion, not per-operation locking or automatic journal recovery.

## WORK 0.6.5 / storage lock foundation (development)
- Add isolated Web Locks API exclusive coordination primitive with fail-closed unsupported/busy behavior, release on success/error and tests with two actual Chromium tabs. Existing synchronous production writes do not yet acquire the lock; no additional production concurrency guarantee is claimed. Next migrate all write paths before journal replay. No user-data schema changes.

## Proposed RC 1.0.0-rc.28 / WORK journal diagnostics
- Read-only journal inspection distinguishes original, fully written, mixed, diverged, malformed and unstable records. Validates unique supported keys and JSON container shapes, compares two reads, displays localized diagnosis with existing emergency export. Does not clear or replay journals: another tab may still be writing. Automatic recovery requires exclusive write coordination first.

## Proposed RC 1.0.0-rc.27 / WORK interrupted write detection
- Persist before/after raw values for calendar multi-key writes before modifying data. Clear journal after verified success or complete rollback; keep it on interruption or uncertain rollback. Block subsequent writes when a pending journal exists and include it in emergency export. No automatic replay, cross-tab mutex, or recovery of backup import/delete transactions. Extra storage required for the journal; quota failure before data writes is safe.

## Proposed RC 1.0.0-rc.26 / WORK emergency recovery export
- On storage write lockout, offer explicitly confirmed read-only emergency export of raw WORK profile storage, including malformed and orphaned profile entries. Only known work data keys are included, with two matching reads; no repair or overwrite is attempted. Separate format from normal backup; not directly importable. Unencrypted; keep private. Added raw preservation and unstable-read tests and a browser download regression.

## Proposed RC 1.0.0-rc.25 / WORK 0.6.5 data reliability — stale tab guard
- Optimistic raw-value snapshot of active profile keys and profile registry. Storage events and pre-write comparisons block stale calendar, finance, profile and destructive backup actions. Failed writes recheck snapshot; malformed JSON or wrong container shape blocks writes instead of replacing raw data. Explicit reload confirmation, existing data schema unchanged. Read-only backup export remains available. This is not a mutex, atomic multi-tab transaction, or full schema validation; concurrent check/write races and crash recovery remain separate work.

## Proposed RC 1.0.0-rc.23 / WORK UI polish
- Compact mobile calendar, gross-first monthly summary and secondary night/extra counts in accrual details. Editor tariff, template and event sections collapse by default; existing tariff/event details open automatically, hidden tariff inputs stay disabled when inapplicable. Invalid fields open their group. No calculation or persistent data changes. Visual QA asserts compact summary and collapsed editor defaults. Preserve unchanged translated nodes during re-render to reduce disruption of disclosure clicks; expand tariffs when applying a template with tariff rows. Regression tests explicitly open collapsed groups. Screenshot capture also runs after a failed functional test for diagnostics. Diagnostic screenshot revealed calendar snackbar overlaying the settings disclosure. Scope day notifications to the calendar, preserve the existing undo timeout across navigation, allow pointer events only on the Undo button, restore native summary activation. Regression checks navigation during active undo and verifies the settings disclosure is accessible. Cache revision rc.24.

## Proposed RC 1.0.0-rc.21 / WORK app shell redesign
- Mutually exclusive Calendar, Finance, Reports and Settings screens on all viewports; hash navigation and back/forward. Compact app header, smaller calendar, optional explanations, finance actions in collapsible groups and finance month picker. Existing calculation, finance and profile models unchanged.
- Browser tests navigate through actual screen controls; screen isolation and history checks. Fix ambiguous nested summary selectors and theme/language conditional toggling. Audit checks actual rendered visibility and overflow on all four screens in 112 combinations. Schedule, pay and profile disclosures start collapsed.

## Proposed RC 1.0.0-rc.20 / WORK Calendar 0.6.4 undo
- Single-day save/restore undo for 12 seconds, in memory only, with event and shift snapshots, conflict checks against local storage, and invalidation on bulk operations or external storage changes. No change to persistent schema; no general cross-tab transaction guarantee. Financial journal empty state. Responsive audit checks 28 combinations of seven viewport widths, both languages and themes; verifies page and modal geometry. Narrow form sizing adjustments.

## Proposed RC 1.0.0-rc.19 / WORK Calendar 0.6.4 compact controls
- Direct day-type buttons, selected state and accessible group; original select retains existing draft behavior. Month title opens a localized month/year picker with explicit apply/cancel and supported date bounds. Schedule and pay settings are collapsible (open initially), extra earnings collapsed by default; invalid inputs reopen their group. No data or calculation changes.

## Proposed RC 1.0.0-rc.18 / WORK Calendar 0.6.4 navigation
- Fixed mobile four-item section navigation (anchor links, not separate screens), desktop inline navigation, calendar action disclosure and tap-accessible hints. No calculation changes.
- Browser-wide display preferences: Sunday/Monday first, show/hide hours and pay independently. Preferences persisted separately from work profiles, not included in backups. Reports and calculations unaffected. Added mobile regression tests.

## Proposed RC 1.0.0-rc.17 / WORK Calendar 0.6.4 UI/UX
- Native modal day editor: bottom sheet on narrow screens, centered dialog on desktop, scrollable content with persistent action footer, Escape/close/cancel, focus restoration, no accidental backdrop dismissal. Live shift estimate follows rate history and individual tariffs; piecework remains unavailable by day. Success snackbar after durable save/restore. No storage schema changes.
- Wait for actual modal geometry after entrance animation in browser tests. Warn before discarding modified day drafts; Escape, close and cancel respect the confirmation. Shared branded confirmation dialog now handles unsaved day drafts and template deletion; other native confirmation flows are unchanged.

## Proposed RC 1.0.0-rc.16 / WORK Calendar rate history
- Optional effective-date hourly and per-shift rate history per profile and currency. On first entry, explicit confirmation fixes existing general rate as baseline, not inferred past pay. Individual shift rates take precedence. Reports and tariff breakdown use same history. Up to 200 entries per currency/mode. Salary, piecework, schedules and bonuses remain unversioned. Confirmed finance unchanged.
- Added regression coverage for rate boundaries, individual overrides, tariffs, cross-month totals, backup validation and mobile rate-history workflow. Settings link opens history.
- Optional history field in existing settings; old backups without history remain accepted. New backups include history, which older builds cannot import. No storage key changes.

## Proposed RC 1.0.0-rc.15 / WORK Calendar 0.6.3 functional audit
- Calendar writes no longer silently swallow storage errors; day editor retains draft, template/restore operations commit in-memory state only after storage succeeds. Multi-key shift/event and settings writes attempt rollback on failure, with explicit critical warning if rollback fails. Not a crash-proof transaction or cross-tab lock. Settings retry and bilingual warnings.
- Added storage failure unit tests and browser quota simulations for draft preservation, rollback and settings retry.
- Existing keys unchanged. Historical rate versioning, multi-tab concurrency and full storage hardening remain separate tasks.

## Proposed RC 1.0.0-rc.14 / WORK Calendar 0.6.2 mobile UX
- Calendar first, compact month controls, quick navigation, editor immediately after calendar, optional accrual details. Profile management and backup moved below primary workspace. No changes to data keys or calculation rules.
- Landing page accurately describes available free web app, Android still unreleased. Updated bilingual browser assertions; reports navigation opens the corresponding section. Regression example: November 2026, 21 shifts, 168 hours, 700/hour with two shifts at 720/hour = 117920.

## Proposed RC 1.0.0-rc.13 / WORK Calendar 0.6.1
- Versioned JSON backups for all profiles or current profile, SHA-256 integrity check, strict validation, preview and additive import with fresh IDs and registry commit last. Existing records untouched; 20-profile limit, 8 MiB payload limit. Unencrypted; keep private. Preferences recorded but not applied on import.
- Secondary profile deletion requires confirmation and typed DELETE; main protected. Local files only, no cloud sync. Export before deleting. Added backup tests.

## Proposed RC 1.0.0-rc.12 / WORK Calendar 0.6.0
- Up to 20 local work profiles with name, color, optional personal/employer/job/site details. Existing main-profile keys remain unchanged. Other profiles have isolated settings, overrides, events, templates, monthly values and financial journal; switching reloads the document. Language/theme remain shared. No profile deletion before backup support.
- Optional profile metadata in CSV/HTML/print reports, off by default. ICS identifiers separated by profile, preserving main profile IDs. No personal data in ICS. Tests for isolation and compatibility.

## Proposed RC 1.0.0-rc.11 / WORK Calendar 0.5.0
- Period statistics: monthly forecast bars, average per full month, gross per paid hour. Export selectable monthly/day/tariff records, optional financial records for full accrual months and optional day events/comments. Finance/comments excluded by default.
- Local CSV (UTF-8 BOM, semicolon, formula protection), standalone escaped HTML, browser print/save-as-PDF, and all-day shift ICS without money or comments. No native PDF generator or XLSX in this release. Financial journal values are separate from forecasts; no currency conversion. Daily rounding may differ from monthly totals.

## Proposed RC 1.0.0-rc.10 / WORK Calendar 0.4.4
- Day, Monday-first week, half-months, month, quarter, year, configurable cycle starting on days 1–28, custom ranges/rotations up to 3660 days. UTC date arithmetic, month-wise forecasts with overrides and tariff segments.
- Full months include monthly bonuses/output once; partial months exclude bonus, and partial piecework totals are unavailable. Monthly salary norms use stored values/defaults. Current global settings and selected currency are used, not historical rates or FX conversions. Financial journal untouched.

## Proposed RC 1.0.0-rc.9 / WORK Calendar 0.4.3
- Bulk operations across up to 366 dates: template, hourly/shift rate, hours and breaks, schedule copy, event copy/assignment, separate restore schedule and clear events. Preview before applying, validated single-map local storage write and conflict-aware undo of last bulk operation until reload.
- Rates/hours affect working days only; copying schedule materializes the effective source shifts, including rest days. Events copied separately. Existing finance records untouched. No cloud synchronization.

## Proposed RC 1.0.0-rc.8 / WORK Calendar 0.4.2
- Saving a comment or event alone no longer creates a shift override; subsequent schedule edits still apply to that date.
- Calendar cells show paid time and daily gross estimates excluding monthly bonuses; daily rounding may differ from monthly totals. Piecework has no daily allocation.
- Month navigation, calendar first on mobile, independent date events/comments/color markers and up to 30 currency-specific reusable shift templates. Applying a template edits the draft only until saved. Events do not affect pay or disappear when restoring the schedule.
- Added regression tests; merge after CI. No public personal data.

## Proposed RC 1.0.0-rc.7 / WORK Calendar 0.4.1
- Hourly shifts support up to 20 named tariff segments with integer minutes and configurable multipliers; remaining paid minutes use the base rate. Monthly tariff breakdown reconciles to rounded base pay. Existing records preserved. Global multiplier applies additionally; non-hourly modes ignore tariff segments.
- Roadmap updated: 0.4.2 informative calendar, events and templates; 0.4.3 bulk editing; 0.4.4 flexible pay periods; 0.5.0 reports; 0.6.x profiles and backup; 0.7.0 Android; 0.8.0 PRO; 0.9.0 QA; 1.0.0 commercial release.

## Proposed RC 1.0.0-rc.6 / WORK Calendar 0.4.0
- Month- and currency-specific local financial journal: advances, payments, deductions and comments, signed balance, confirmed gross accrual separate from forecast.
- Fixing accrual preserves amount despite schedule or rate changes; does not freeze calendar. Deductions manual; balance is not a legal debt determination. Delete/reopen require confirmation. Up to 1,000 operations per month/currency, no server or cross-device sync.
- Unit and browser tests for persistence, currency/month separation and fixation.

## Proposed RC 1.0.0-rc.5 / WORK Calendar 0.3.0
- Independently stored per-date hourly and per-shift rate overrides; no accidental conversion between units.
- Hourly, per-shift, prorated salary and piecework estimates, with optional individual shift rate, base multiplier, flat night shift bonus and monthly bonus.
- Month-specific target hours, output and bonuses; existing schedule and override keys retained. General pay settings apply to viewed months; not a historical payroll ledger.
- No statutory night hours, tax, overtime or holiday rules. Salary is uncapped proportional to entered target hours. New regression tests; merge after CI.

## Proposed RC 1.0.0-rc.4 / WORK Calendar 0.2.0
- Avoid duplicate settings change renders on field blur so calendar clicks retain their target.
- Date-level overrides for day shifts, night shifts and rest days, with individual durations and unpaid breaks.
- Extra shifts and night shift counts; restore individual dates to the repeating cycle. Separate local storage preserves existing settings.
- Night shift is a classification only; no night-hour calculation or premiums. No Android APK or production release in this branch.

## Proposed next RC (1.0.0-rc.3)
- Free local-first WORK Calendar: repeating shift patterns, custom cycles, monthly hours and gross base earnings estimate, currency selection, local settings, bilingual themes and offline shell.
- Added calculation and browser regression coverage. Pay estimate excludes premiums, taxes and statutory overtime; no employer payroll claim.

## Proposed next RC (1.0.0-rc.2)
- Introduced a bilingual VRSTK WORK concept section, separate from released products and APK downloads.
- Introduced studio capabilities without publishing unconfirmed pricing or contact details.
- Added regression checks for honest product status and language switching; refreshed PWA cache identifier.
- No production release or domain changes in this branch.

## 1.0.0-rc.1 — 2026-11-30
- Release synchronization triggered by changes to its implementation in main, hourly schedule and manual dispatch.
- Added sync unit tests and stricter server-side APK asset validation.
- Versioned PWA shell, public website and workflow links in profile README.
- Stable release pending successful RC CI, actual synchronization and Pages deployment, device verification.

## 0.9.2
Hourly release snapshot synchronization and three-tier release data fallback.

## 0.9.1
Dated bundled fallback for GitHub API errors; offline APK links hidden.

## 0.9.0
Website QA (Node static checks and Chromium smoke tests), release sorting and offline handling.

## 0.8.0
Bilingual searchable catalog and documented product features, limits and installation requirements.

## 0.7.0
Static product URLs, metadata, sitemap and social previews.

## 0.6.0
Local Fira fonts, session cache and PWA updates.

## 0.5.0
Installable PWA and offline shell.

## 0.4.0
Product artwork and screenshot registry.

## 0.3.0
Download Center and separate release channels.

## 0.2.0
Individual product pages and release history.

## 0.1.0
Initial bilingual responsive site.
