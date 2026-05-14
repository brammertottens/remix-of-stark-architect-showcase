#!/usr/bin/env node

/**
 * Lock-file Hash Verification (preinstall guard)
 *
 * Computes SHA-256 of package-lock.json and compares it against the
 * baseline stored in .lock-file-hash. Exits non-zero on mismatch so
 * `npm install` aborts before any packages are downloaded.
 *
 * Bootstrap behaviour: if .lock-file-hash is absent or empty, the
 * current digest is written and exit 0. Commit the file so future
 * installs validate against it.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const LOCK_FILE = path.join(ROOT, 'package-lock.json');
const HASH_FILE = path.join(ROOT, '.lock-file-hash');

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

function digest(filePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex');
}

function readBaseline() {
  if (!fs.existsSync(HASH_FILE)) return '';
  return fs.readFileSync(HASH_FILE, 'utf8').replace(/[#].*$/gm, '').trim();
}

function writeBaseline(hash) {
  fs.writeFileSync(HASH_FILE, hash + '\n');
}

function main() {
  if (!fs.existsSync(LOCK_FILE)) {
    console.log(
      `${YELLOW}[verify-lock-file-hash] package-lock.json not found — skipping (nothing to verify yet).${RESET}`
    );
    process.exit(0);
  }

  const current = digest(LOCK_FILE);
  const baseline = readBaseline();

  if (!baseline) {
    writeBaseline(current);
    console.log(
      `${GREEN}[verify-lock-file-hash] Baseline recorded in .lock-file-hash${RESET}`
    );
    console.log(`  SHA-256: ${current}`);
    console.log('  Commit .lock-file-hash alongside package-lock.json.');
    process.exit(0);
  }

  if (baseline !== current) {
    console.error(`\n${RED}✗ Lock-file integrity check FAILED${RESET}`);
    console.error(`  Expected SHA-256 (.lock-file-hash): ${baseline}`);
    console.error(`  Actual   SHA-256 (package-lock):    ${current}`);
    console.error('\n  package-lock.json does not match the trusted baseline.');
    console.error('  Possible causes:');
    console.error('    • Tampering or a malicious dependency update');
    console.error('    • A legitimate, intentional lockfile change');
    console.error('\n  If the change is intentional, refresh the baseline and');
    console.error('  commit both files together:');
    console.error('    node -e "process.stdout.write(require(\'crypto\').createHash(\'sha256\').update(require(\'fs\').readFileSync(\'package-lock.json\')).digest(\'hex\')+\'\\n\')" > .lock-file-hash');
    console.error('    git add package-lock.json .lock-file-hash');
    process.exit(1);
  }

  console.log(
    `${GREEN}✓ Lock-file integrity verified (SHA-256: ${current.slice(0, 12)}…)${RESET}`
  );
  process.exit(0);
}

main();
