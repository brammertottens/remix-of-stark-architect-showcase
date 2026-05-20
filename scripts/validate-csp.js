#!/usr/bin/env node

/**
 * Content Security Policy (CSP) Validation Script
 *
 * Validates CSP configuration and header syntax to ensure proper
 * XSS protection before deployment.
 *
 * Exit 0 = validation passed, 1 = failure
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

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
    const { cspPolicy, generateCSPHeader } = await import(pathToFileURL(configPath).href);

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

    // Parity check: ensure index.html and public/_headers stay in sync
    // with the canonical CSP produced by csp-config.js.
    const parityOk = verifyCSPParity(header);
    if (!parityOk) {
      return false;
    }

    return true;

  } catch (e) {
    fail(`Failed to validate CSP config: ${e.message}`);
    return false;
  }
}

// ── Parity check across all CSP outputs ──────────────────

const CSP_PLACEHOLDER = '__CSP_HEADER__';

function extractCSPFromHtml(html) {
  // Match the meta tag, then capture content="..." or content='...' allowing
  // the opposite quote character to appear inside (CSP values contain single
  // quotes like 'self', so a naïve [^"'] character class breaks early).
  const match = html.match(
    /<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*content=(?:"([^"]*)"|'([^']*)')/i
  );
  if (!match) return null;
  return match[1] ?? match[2];
}

function extractCSPFromHeaders(headersFile) {
  for (const line of headersFile.split(/\r?\n/)) {
    const match = line.match(/^\s*Content-Security-Policy\s*:\s*(.+?)\s*$/i);
    if (match) return match[1];
  }
  return null;
}

function compareCSP(label, actual, expected) {
  if (actual === expected) {
    ok(`${label} matches generated CSP`);
    return true;
  }
  fail(`${label} does not match generated CSP`);
  log(`  expected: ${expected}`);
  log(`  actual:   ${actual}`);
  return false;
}

function verifyCSPParity(expectedHeader) {
  section('Verifying CSP parity across outputs');

  let allOk = true;

  // index.html: source uses placeholder; compiled dist/index.html should
  // have the literal CSP injected by the Vite plugin.
  const sourceHtmlPath = path.join(process.cwd(), 'index.html');
  if (fs.existsSync(sourceHtmlPath)) {
    const sourceHtml = fs.readFileSync(sourceHtmlPath, 'utf8');
    const sourceCsp = extractCSPFromHtml(sourceHtml);
    if (sourceCsp === null) {
      fail('index.html has no Content-Security-Policy meta tag');
      allOk = false;
    } else if (sourceCsp === CSP_PLACEHOLDER) {
      ok(`index.html uses ${CSP_PLACEHOLDER} placeholder (resolved at build)`);
    } else if (!compareCSP('index.html (source)', sourceCsp, expectedHeader)) {
      allOk = false;
    }
  } else {
    fail('index.html not found');
    allOk = false;
  }

  const compiledHtmlPath = path.join(process.cwd(), 'dist', 'index.html');
  if (fs.existsSync(compiledHtmlPath)) {
    const compiledHtml = fs.readFileSync(compiledHtmlPath, 'utf8');
    const compiledCsp = extractCSPFromHtml(compiledHtml);
    if (compiledCsp === null) {
      fail('dist/index.html has no Content-Security-Policy meta tag');
      allOk = false;
    } else if (compiledCsp === CSP_PLACEHOLDER) {
      fail(`dist/index.html still contains ${CSP_PLACEHOLDER} — Vite plugin did not run`);
      allOk = false;
    } else if (!compareCSP('dist/index.html (compiled)', compiledCsp, expectedHeader)) {
      allOk = false;
    }
  }

  // public/_headers: must reflect the generated CSP verbatim.
  const headersPath = path.join(process.cwd(), 'public', '_headers');
  if (fs.existsSync(headersPath)) {
    const headersFile = fs.readFileSync(headersPath, 'utf8');
    const headersCsp = extractCSPFromHeaders(headersFile);
    if (headersCsp === null) {
      fail('public/_headers has no Content-Security-Policy entry');
      allOk = false;
    } else if (!compareCSP('public/_headers', headersCsp, expectedHeader)) {
      allOk = false;
    }
  } else {
    fail('public/_headers not found — run scripts/generate-csp-headers.js first');
    allOk = false;
  }

  return allOk;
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
