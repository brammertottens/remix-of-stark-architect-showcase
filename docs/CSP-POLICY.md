# Content Security Policy (CSP) Implementation

## Overview

This document describes the Content Security Policy (CSP) implementation for ARCH STUDIO. CSP is a critical security control that provides defense-in-depth protection against Cross-Site Scripting (XSS) vulnerabilities by restricting which scripts, styles, and other resources can be executed or loaded.

## Why CSP Matters

XSS attacks are one of the most common web security vulnerabilities. CSP helps prevent XSS by:
- Blocking inline scripts that could be injected by attackers
- Restricting script execution to trusted sources only
- Preventing unsafe eval operations
- Protecting against clickjacking attacks

## Current Policy

The ARCH STUDIO application enforces the following CSP directives:

```
default-src 'self';
script-src 'self' 'wasm-unsafe-eval';
style-src 'self' 'unsafe-inline';
img-src 'self' data: https:;
font-src 'self' data:;
connect-src 'self';
frame-ancestors 'none';
base-uri 'self';
form-action 'self';
```

## Directive Explanations

### `default-src 'self'`
**Purpose**: Sets the default policy for all resource types to same-origin only.
**Impact**: Any resource type not explicitly defined inherits this restriction.

### `script-src 'self' 'wasm-unsafe-eval'`
**Purpose**: Restricts JavaScript execution to scripts from the same origin and permits WebAssembly.
**Why `'wasm-unsafe-eval'`**: Required for Vite development server and SWC compiler which use WebAssembly internally.
**Security**: Blocks all inline scripts and external scripts from untrusted sources.

### `style-src 'self' 'unsafe-inline'`
**Purpose**: Allows stylesheets from same origin and inline styles.
**Why `'unsafe-inline'`**: Required for Tailwind CSS utility classes which generate inline styles.
**Note**: While `'unsafe-inline'` for styles is less secure, the risk is mitigated by the strict `script-src` policy.

### `img-src 'self' data: https:`
**Purpose**: Allows images from same origin, data URIs, and any HTTPS source.
**Rationale**: Supports external images (portfolio projects, social media), embedded images, and uploaded content.

### `font-src 'self' data:`
**Purpose**: Allows fonts from same origin and data URIs.
**Rationale**: Supports custom fonts and embedded font data.

### `connect-src 'self'`
**Purpose**: Restricts AJAX, WebSocket, and fetch() calls to same origin only.
**Security**: Prevents data exfiltration to unauthorized domains.

### `frame-ancestors 'none'`
**Purpose**: Prevents the page from being embedded in any frame or iframe.
**Security**: Protects against clickjacking attacks.

### `base-uri 'self'`
**Purpose**: Restricts the base URL to same origin only.
**Security**: Prevents attackers from changing the base URL to redirect resource loading.

### `form-action 'self'`
**Purpose**: Restricts form submissions to same origin only.
**Security**: Prevents forms from being submitted to malicious external sites.

## Implementation

CSP is implemented in three layers for defense-in-depth:

### 1. HTML Meta Tag (`index.html`)
The CSP is defined as a meta tag in the HTML head section, providing baseline protection even if HTTP headers are not configured.

### 2. Development Server Headers (`vite.config.ts`)
The Vite development server is configured to serve CSP headers, allowing developers to test CSP compliance locally and catch violations early.

### 3. Production HTTP Headers (Lovable Platform)
CSP headers should be configured at the hosting/CDN level through the Lovable platform deployment settings for maximum security.

## Configuration Management

All CSP directives are centrally managed in `csp-config.js`:

```javascript
import { cspPolicy, generateCSPHeader } from './csp-config.js';
```

This allows for easy updates and consistency across the application.

## Adding New Trusted Sources

If you need to add new trusted sources (e.g., a third-party analytics or CDN):

1. **Update `csp-config.js`**: Add the new source to the appropriate directive
   ```javascript
   'script-src': ["'self'", "'wasm-unsafe-eval'", 'https://trusted-cdn.com']
   ```

2. **Test locally**: Run `npm run dev` and verify no CSP violations
   ```bash
   npm run dev
   # Open browser console and check for CSP violations
   ```

3. **Validate**: Run the validation script
   ```bash
   npm run validate-csp
   ```

4. **Update documentation**: Document why the new source is trusted

5. **Deploy**: Update production CSP headers via Lovable platform

## Troubleshooting CSP Violations

### Viewing CSP Violations

1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Look for messages starting with "Content Security Policy:"

### Common Violations and Solutions

#### Blocked Inline Script
**Error**: `Refused to execute inline script because it violates CSP directive`
**Solution**: Move the script to a separate .js file or use nonces (see Advanced section)

#### Blocked External Script
**Error**: `Refused to load script from 'https://example.com' because it violates CSP directive`
**Solution**: Add the trusted domain to `script-src` in `csp-config.js`

#### Blocked External Image
**Error**: `Refused to load image from 'http://example.com' because it violates CSP directive`
**Solution**: Ensure images are loaded over HTTPS (HTTP is blocked by default)

#### Blocked API Call
**Error**: `Refused to connect to 'https://api.example.com' because it violates CSP directive`
**Solution**: Add the API domain to `connect-src` in `csp-config.js`

## Testing CSP

### Local Testing

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open the application in a browser

3. Open Developer Tools and check the Console for CSP violations

4. Navigate through all pages and test all interactive features

### Production Testing

1. Deploy to production

2. Use browser DevTools Network tab to verify CSP headers are present:
   ```
   Content-Security-Policy: default-src 'self'; script-src...
   ```

3. Or use curl:
   ```bash
   curl -I https://your-domain.com | grep -i content-security-policy
   ```

### Automated Testing

CSP validation is automatically run before every build:
```bash
npm run build
# CSP validation runs as part of prebuild hook
```

## Monitoring

### Client-Side Monitoring

The browser automatically reports CSP violations to the console. For production monitoring, consider:

1. **Sentry Integration**: Configure Sentry to capture CSP violations automatically
2. **Custom Reporting**: Implement a `securitypolicyviolation` event listener
3. **Report URI**: Configure an external CSP violation reporting service

### Manual Monitoring

Regularly review:
- Browser console logs during testing
- User-reported issues that might be CSP-related
- New dependency requirements that might need CSP updates

## Best Practices

1. **Never use `'unsafe-inline'` for scripts**: Always use external script files or nonces
2. **Minimize `'unsafe-inline'` usage**: Use it only for styles when necessary (e.g., Tailwind CSS)
3. **Avoid `'unsafe-eval'`**: Only use `'wasm-unsafe-eval'` when WebAssembly is required
4. **Keep CSP strict**: Only add trusted sources when absolutely necessary
5. **Document changes**: Always document why a source was added to CSP
6. **Test thoroughly**: Test CSP changes in development before deploying to production
7. **Review regularly**: Quarterly reviews of CSP policy and trusted sources

## Maintenance Schedule

- **Weekly**: Review CSP violations in production (if monitoring is enabled)
- **Monthly**: Review new dependencies for CSP requirements
- **Quarterly**: Full CSP policy review and audit
- **Per Change**: Update CSP when adding new dependencies or external services

## Resources

- [OWASP CSP Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [MDN CSP Documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/) - Tool to evaluate your CSP
- [Content Security Policy Reference](https://content-security-policy.com/)

## Support

For questions or issues related to CSP:
1. Check this documentation for troubleshooting steps
2. Review CSP violations in browser console
3. Consult OWASP CSP best practices
4. Test changes in development before production deployment
