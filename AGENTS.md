# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- The scripts in `startos/utils.ts` call and edit Downtify's own Python modules. On an upstream bump, check
  that every place `downtify/auth/users.py` hashes `DEFAULT_PASSWORD` still matches the `sed` pattern, and
  that it still marks accounts with `default_password`.
- `AuthStore` and `UserStore` must share one reentrant database transaction for password and session writes.
