/**
 * Content Security Policy (CSP) Configuration
 *
 * This file defines the CSP directives used to protect against XSS vulnerabilities.
 *
 * Directive Explanations:
 * - default-src 'self': Sets baseline to same-origin only for all resource types
 * - script-src 'self' 'wasm-unsafe-eval': Allows scripts from same origin and WebAssembly (required for Vite/SWC)
 * - style-src 'self' 'unsafe-inline': Allows inline styles (required for Tailwind CSS utility classes)
 * - img-src 'self' data: https:: Allows images from same origin, data URIs, and HTTPS sources
 * - font-src 'self' data:: Allows fonts from same origin and data URIs
 * - connect-src 'self': Restricts API calls to same origin
 * - frame-ancestors 'none': Prevents clickjacking by blocking all framing
 * - base-uri 'self': Restricts base URL changes to same origin
 * - form-action 'self': Restricts form submissions to same origin
 * - report-uri '/csp-report': Endpoint for CSP violation reports (optional)
 */

export const cspPolicy = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'wasm-unsafe-eval'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'https:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'"],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"]
};

/**
 * Generates a CSP header string from the policy configuration
 * @returns {string} CSP header value
 */
export function generateCSPHeader() {
  return Object.entries(cspPolicy)
    .map(([key, values]) => `${key} ${values.join(' ')}`)
    .join('; ');
}
