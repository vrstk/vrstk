# VRSTK Website — changelog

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
