#!/usr/bin/env node

/**
 * Content Security Policy (CSP) Validation Script
 *
 * Validates CSP configuration and header syntax to ensure proper
 * XSS protection before deployment.
 *
 * Exit 0 = validation passed, 1 = failure
 */

const fs = require('fs');
const path = require('path');

// ── Logging helpers ────────────────────────────────────────

const C = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log     = (m, c = C.reset) => console.log(`${c}${m}${C.reset}`);
const section = (t) => { console.log('\n' + '='.repeat(60)); log(t, C.cyan); console.log('='.repeat(60)); };
const ok      = (m) => log(`✓ ${m}`, C.green);
const warn    = (m) => log(`⚠ ${m}`, C.yellow);
const fail    = (m) => log(`✗ ${m}`, C.red);

// ── CSP Validation ────────────────────────────────────────

async function validateCSPConfig() {
  section('Validating CSP Configuration');

  const configPath = path.join(process.cwd(), 'csp-config.js');
  if (!fs.existsSync(configPath)) {
    fail('csp-config.js not found!');
    return false;
  }

  try {
    // Dynamic import for ES modules
    const configUrl = new URL(`file://${configPath}`);
    const { cspPolicy, generateCSPHeader } = await import(configUrl.href);

    // Validate policy object
    if (!cspPolicy || typeof cspPolicy !== 'object') {
      fail('cspPolicy is not a valid object');
      return false;
    }

    ok('CSP configuration loaded successfully');

    // Generate and validate header
    const header = generateCSPHeader();
    log(`Generated CSP Header:\n  ${header}\n`);

    // Validate header syntax
    const directives = header.split(';').map(d => d.trim()).filter(Boolean);
    let hasErrors = false;

    for (const directive of directives) {
      const [directiveName, ...sources] = directive.split(/\s+/);

      if (!directiveName || !directiveName.match(/^[a-z-]+$/)) {
        fail(`Invalid directive name: "${directiveName}"`);
        hasErrors = true;
      } else {
        ok(`  ${directiveName}: ${sources.join(' ')}`);
      }
    }

    if (hasErrors) {
      return false;
    }

    // Check for critical directives
    const criticalDirectives = ['default-src', 'script-src', 'frame-ancestors'];
    const definedDirectives = directives.map(d => d.split(/\s+/)[0]);

    for (const critical of criticalDirectives) {
      if (!definedDirectives.includes(critical)) {
        warn(`Missing recommended directive: ${critical}`);
      }
    }

    // Warn about unsafe directives
    if (header.includes("'unsafe-inline'") && header.includes("script-src")) {
      const scriptSrcDirective = directives.find(d => d.startsWith('script-src'));
      if (scriptSrcDirective && scriptSrcDirective.includes("'unsafe-inline'")) {
        warn("script-src contains 'unsafe-inline' - consider using nonces or hashes for better security");
      }
    }

    if (header.includes("'unsafe-eval'")) {
      warn("CSP contains 'unsafe-eval' - this weakens XSS protection");
    }

    ok('CSP validation passed');
    return true;

  } catch (e) {
    fail(`Failed to validate CSP config: ${e.message}`);
    return false;
  }
}

// ── Main ──────────────────────────────────────────────────

async function main() {
  log('\n🔒 CSP Configuration Validation', C.blue);
  log('================================\n', C.blue);

  const passed = await validateCSPConfig();

  section('Validation Summary');

  if (passed) {
    ok('CSP validation passed! ✓');
    process.exit(0);
  } else {
    fail('CSP validation failed. Review output above.');
    process.exit(1);
  }
}

main().catch(e => {
  fail(`Unexpected error: ${e.message}`);
  process.exit(1);
});
