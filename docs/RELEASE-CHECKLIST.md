# VRSTK Website release gate

Candidate: 1.0.0-rc.1

- [x] v0.9.2 Website QA passed: https://github.com/vrstk/vrstk/actions/runs/46370317262
- [x] v0.9.2 Pages deployment passed: https://github.com/vrstk/vrstk/actions/runs/46370316532
- [x] RC source includes sync unit tests and first-run push trigger.
- [x] RC.1 Website QA passed: https://github.com/vrstk/vrstk/actions/runs/46370782595
- [x] RC.1 Release Sync passed: https://github.com/vrstk/vrstk/actions/runs/46370782596 (output commit needs independent data review).
- [x] RC.1 post-sync Pages deployment passed: https://github.com/vrstk/vrstk/actions/runs/46370818860
- [ ] Next RC studio changes pass QA and deploy after review.
- [ ] Verify on Android: PWA update, both themes, both languages, catalog, release history, both channels, APK download, offline/reconnect.
- [ ] Publish stable version only after verification.

## Known limitations
Public GitHub API and raw.githubusercontent.com may be unavailable; bundled backup is dated and can be stale. Scheduled Actions may be delayed or disabled. Screenshots of actual apps are not yet published; four web icons are provisional. APK signatures are not independently verified by the website. English UI is client-side. Custom domain and DNS are unchanged. No paid API or separate backend.
