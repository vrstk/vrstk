# WORK 0.6.5 — Reliability acceptance checklist

Scope: storage, transaction diagnostics and recovery, backup import/export, password-protected backup. Target RC.35. This is a developer acceptance checklist, not an external security audit.

## Release gate

- [x] RC.34 unit, browser and visual capture jobs passed on branch (GitHub Actions 46587381789 and 46587359960).
- [x] RC.34 merged and Pages deployment passed (46587960901).
- [x] Initial RC.35 branch QA passed (46588088390).
- [ ] Final RC.35 branch and pull request QA, including confirmed rollback and encrypted import regressions.
- [ ] Merge and verify main QA and Pages deployment.
- [ ] Physical Android device acceptance and service worker update from existing installation; retain user backup.

## Guarantees and limits

- Web Locks serializes cooperating WORK documents within the origin. Older scripts and other applications do not honor this lock. Close older tabs before upgrading. No write access in browsers without Web Locks.
- Local storage is not encrypted. It may be cleared or evicted by the browser or device. Export backups externally.
- Ordinary backup rejects a pending journal and invalid registry, validates included records, and compares observed raw values. Reads are not atomic.
- Calendar mixed rollback supports only the two explicit key pairs. Coherent journals may be acknowledged with confirmation. Mixed backup import/delete, invalid or divergent journals require technical recovery from a raw emergency export.
- A journal consumes extra storage; if allocating it fails, multi-key mutation is rejected. This is not a database transaction or power-loss durability guarantee.
- Encrypted backup uses local Web Crypto AES-GCM and PBKDF2. Password recovery is unavailable. Plaintext and emergency backups are unencrypted. No independent cryptographic/security review has been performed.
- Legacy backup schema remains supported; actual cross-device browser compatibility has not been demonstrated by Chromium CI alone.

## Next milestone

Proceed to 0.7.0 WEB COMPLETE after release gate, with compensation and travel expense semantics first. Maintain separate earned wages, reimbursements, payments and deductions. No Android repository or implementation before web acceptance.
