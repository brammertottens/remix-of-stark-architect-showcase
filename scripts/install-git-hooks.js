#!/usr/bin/env node

/**
 * Git hook installer (prepare script)
 *
 * Copies the version-controlled hooks in .githooks/ into this clone's
 * .git/hooks/ so every contributor gets the lock-file integrity guard
 * automatically after `npm install` / `bun install`.
 *
 * Safe to run anywhere: if this isn't a git working tree (e.g. installed as
 * a dependency, or a checkout without a .git directory) it silently skips.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, '.githooks');

const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

// Resolve the real git directory. Normally .git is a directory, but for
// worktrees and submodules it's a file containing "gitdir: <path>".
function resolveGitDir() {
  const dotGit = path.join(ROOT, '.git');
  if (!fs.existsSync(dotGit)) return null;
  if (fs.statSync(dotGit).isDirectory()) return dotGit;
  const match = fs.readFileSync(dotGit, 'utf8').match(/^gitdir:\s*(.+)$/m);
  if (!match) return null;
  return path.resolve(ROOT, match[1].trim());
}

function main() {
  const gitDir = resolveGitDir();
  if (!gitDir) {
    console.log(
      `${YELLOW}[install-git-hooks] Not a git working tree — skipping hook install.${RESET}`
    );
    return;
  }
  if (!fs.existsSync(SRC_DIR)) {
    console.log(
      `${YELLOW}[install-git-hooks] .githooks/ not found — skipping.${RESET}`
    );
    return;
  }

  const hooksDir = path.join(gitDir, 'hooks');
  fs.mkdirSync(hooksDir, { recursive: true });

  for (const name of fs.readdirSync(SRC_DIR)) {
    const src = path.join(SRC_DIR, name);
    if (!fs.statSync(src).isFile()) continue;
    const dest = path.join(hooksDir, name);
    fs.copyFileSync(src, dest);
    fs.chmodSync(dest, 0o755);
    console.log(
      `${GREEN}[install-git-hooks] Installed ${name} → ${path.relative(ROOT, dest)}${RESET}`
    );
  }
}

main();
