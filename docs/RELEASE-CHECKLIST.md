# VRSTK Ecosystem Edition — release gate

Reference build: 423c0f8484e34ad11224dee66862d41b4980951d (2026-12-01).

- [x] WORK-only landing and removal of earlier product listings.
- [x] Consumer landing without developer links, empty APK catalog or unreleased services.
- [x] Static, unit and Chromium functional tests, including 112 responsive WORK combinations and offline PWA checks.
- [x] Visual capture: 60 WORK and 12 landing screenshots, distinct filenames.
- [x] Website QA: https://github.com/vrstk/vrstk/actions/runs/46599656734
- [x] Pages deployment: https://github.com/vrstk/vrstk/actions/runs/46599654569
- [ ] Physical Android acceptance of the current installed PWA update, launch WORK, theme/language, offline/reconnect and preservation of existing data (external backup first).
- [ ] Stable release declaration after device acceptance.

Landing feature development is closed for now. Only corrective maintenance is planned; WORK is the active product priority. The old release-sync workflows and APK download tests are no longer consumer release gates: legacy products are excluded and WORK has no published Android APK. No custom domain migration. Automated Chromium testing is not a substitute for a physical device test.
