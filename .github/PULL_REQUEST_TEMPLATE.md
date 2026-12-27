## Summary

<!-- Briefly describe what changed and why. -->

## Checklist

- [ ] **Scope:** PR is small, focused, and keeps `hemo-core` strictly service-agnostic (no cross-service coupling; live transport stays in `hemo-live`).
- [ ] **Privacy & Secrets:** Zero personal credentials, tokens, cookies, or real student records committed in code, fixtures, or tests.
- [ ] **Pure Blood & i18n:** 100% Blood code (static HTML/CSS only for `site/`), using `MessageKey` for user-facing strings (EN + FR) and synced EN/FR docs if docs changed.
- [ ] **Tests & Fixtures:** Added/updated unit tests and synthetic fixtures; `blood check`, `blood lint`, and `blood test` all pass.
- [ ] **Commits:** Commit messages follow Conventional Commits in English.
