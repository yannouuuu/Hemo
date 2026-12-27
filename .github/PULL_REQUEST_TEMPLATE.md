## Summary

<!-- Briefly describe what changed and why. -->

## Checklist

- [ ] **Scope:** PR is small, focused, and keeps `hemo-core` strictly service-agnostic (no cross-service coupling).
- [ ] **Security & Privacy:** Zero real student data, zero real credentials, zero real TLS/network calls (`caps: []` on libraries; no `.Net` on `hemo-cli`).
- [ ] **Pure Blood & i18n:** 100% Blood code (static HTML/CSS only for `site/`), using `MessageKey` for user-facing strings (EN + FR) and synced EN/FR docs if docs changed.
- [ ] **Tests & Fixtures:** Added/updated unit tests and synthetic fixtures; `blood check`, `blood lint`, and `blood test` all pass with zero warnings.
- [ ] **Commits:** Commit messages follow Conventional Commits in English.
