#!/usr/bin/env node

/**
 * Content Security Policy (CSP) Validation Script
 *
 * Validates CSP configuration and header syntax to ensure proper
 * XSS protection before deployment.
 *
 * Delegates to the shared validator in lib/csp-validator.js, which is
 * also used by the Vite build plugin in vite.config.ts. This script is
 * the standalone entry point used by `npm run validate-csp`.
 *
 * Exit 0 = validation passed, 1 = failure
 */

import { validateCSPConfig } from '../lib/csp-validator.js';

const C = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = (m, c = C.reset) => console.log(`${c}${m}${C.reset}`);
const section = (t) => { console.log('\n' + '='.repeat(60)); log(t, C.cyan); console.log('='.repeat(60)); };
const ok = (m) => log(`✓ ${m}`, C.green);
const fail = (m) => log(`✗ ${m}`, C.red);

function main() {
  log('\n🔒 CSP Configuration Validation', C.blue);
  log('================================\n', C.blue);

  let passed = false;
  try {
    passed = validateCSPConfig();
  } catch (e) {
    fail(`Unexpected error: ${e.message}`);
    process.exit(1);
  }

  section('Validation Summary');

  if (passed) {
    ok('CSP validation passed! ✓');
    process.exit(0);
  } else {
    fail('CSP validation failed. Review output above.');
    process.exit(1);
  }
}

main();
