#!/usr/bin/env node

/**
 * Generates public/_headers from csp-config.js.
 *
 * Keeps the static hosting platform headers (Netlify, Lovable, etc.)
 * in lockstep with the single source of truth in csp-config.js.
 *
 * Exit 0 = success, 1 = failure
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const C = {
  reset: '\x1b[0m',
  red:   '\x1b[31m',
  green: '\x1b[32m',
  blue:  '\x1b[34m',
};

const log  = (m, c = C.reset) => console.log(`${c}${m}${C.reset}`);
const ok   = (m) => log(`✓ ${m}`, C.green);
const fail = (m) => log(`✗ ${m}`, C.red);

const HEADERS_PATH = path.join(process.cwd(), 'public', '_headers');

function buildHeadersFile(cspHeader) {
  return [
    '# Content Security Policy Headers',
    '# This file configures HTTP headers for static hosting platforms (Netlify, Lovable, etc.)',
    '# Generated automatically from csp-config.js by scripts/generate-csp-headers.js — do not edit by hand.',
    '# See docs/CSP-POLICY.md for detailed documentation',
    '',
    '/*',
    `  Content-Security-Policy: ${cspHeader}`,
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: geolocation=(), microphone=(), camera=()',
    '',
  ].join('\n');
}

async function main() {
  log('\n🔒 Generating public/_headers from csp-config.js', C.blue);

  const configPath = path.join(process.cwd(), 'csp-config.js');
  if (!fs.existsSync(configPath)) {
    fail('csp-config.js not found!');
    process.exit(1);
  }

  const { generateCSPHeader } = await import(pathToFileURL(configPath).href);
  const cspHeader = generateCSPHeader();

  fs.mkdirSync(path.dirname(HEADERS_PATH), { recursive: true });
  fs.writeFileSync(HEADERS_PATH, buildHeadersFile(cspHeader), 'utf8');

  ok(`Wrote ${path.relative(process.cwd(), HEADERS_PATH)}`);
}

main().catch((e) => {
  fail(`Failed to generate headers: ${e.message}`);
  process.exit(1);
});
