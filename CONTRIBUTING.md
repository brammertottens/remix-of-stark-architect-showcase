# Contributing

Thanks for contributing! This guide covers the review rules that keep the
project's supply chain trustworthy. For the full rationale, see
[`SECURITY.md`](./SECURITY.md).

## Getting set up

```bash
bun install   # (or npm install) — also installs the git hooks via `prepare`
```

The `prepare` script runs `scripts/install-git-hooks.js`, which installs the
version-controlled hooks from `.githooks/` into your local `.git/hooks/`.

## Lock-file integrity policy

`package-lock.json` and its integrity baseline `.lock-file-hash` are
**coordinated files**. Any change to one must be accompanied by a matching
change to the other, so that `.lock-file-hash` always equals the SHA-256 of
`package-lock.json`.

When you intentionally change dependencies, refresh the baseline and stage
both files in the same commit:

```bash
git show :package-lock.json | shasum -a 256 | awk '{print $1}' > .lock-file-hash
git add package-lock.json .lock-file-hash
git commit -m "chore: update dependencies"
```

### Review requirements (enforced)

Any pull request that modifies `package-lock.json`:

1. **must** also modify `.lock-file-hash` in the same PR, with the two kept
   consistent (verified in CI — `verify-lock-file-hash.js` runs on install
   and fails the build on a mismatch);
2. **must** receive at least **one approving code review** before it can be
   merged; and
3. **must** have a reviewer confirm the dependency change is intentional and
   expected (see the checklist in the pull request template).

These requirements are enforced by **branch protection** on the default
branch — required status checks plus at least one required review approval —
so they cannot be bypassed by pushing directly. The client-side
`pre-commit` hook is only an early-warning tripwire; it can be skipped with
`--no-verify` and is not a substitute for review.

> **Reviewers:** treat an unexplained or unexpected `package-lock.json`
> diff as a supply-chain red flag. Confirm *why* the lockfile changed (new
> dependency, version bump, transitive update) before approving. A lockfile
> change with no corresponding, explained `package.json` or dependency
> change warrants scrutiny.

## Recommended repository settings

To make the policy above enforceable rather than advisory, configure branch
protection on the default branch:

- Require a pull request before merging.
- Require **at least 1 approving review**.
- Require status checks to pass (the security/lock-file CI job).
- Disallow direct pushes and force-pushes to the protected branch.
