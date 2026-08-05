## Summary

<!-- What does this PR change and why? -->

## Dependency / lock-file checklist

Complete this section if the PR touches `package.json`, `package-lock.json`,
or `.lock-file-hash`. See [`CONTRIBUTING.md`](../CONTRIBUTING.md) and
[`SECURITY.md`](../SECURITY.md).

- [ ] This PR does **not** modify `package-lock.json`.  
      *If checked, skip the rest of this section.*
- [ ] `.lock-file-hash` was updated in the same PR and matches the SHA-256 of
      `package-lock.json` (CI `verify-lock-file-hash` check passes).
- [ ] The dependency change is intentional and explained above (new dep,
      version bump, or transitive update — not an unexplained diff).
- [ ] I ran `npm run security-check` (or the equivalent) locally.

## Reviewer confirmation

- [ ] I reviewed the `package-lock.json` diff and confirm the change is
      expected and legitimate.
- [ ] At least one approving review is present before merge (required by
      branch protection).
