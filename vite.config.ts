import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { generateCSPHeader } from "./csp-config.js";
import { validateCSPConfig } from "./lib/csp-validator.js";

const CSP_PLACEHOLDER = "__CSP_HEADER__";

function cspValidationPlugin(): Plugin {
  return {
    name: "validate-csp",
    // Run validation before bundling so the build halts on misconfiguration
    // regardless of whether the npm prebuild hook ran (e.g. `vite build`
    // invoked directly, IDE integrations, lovable.dev).
    // checkCompiledHtml is disabled here because dist/ may be stale from a
    // previous build using a different config.
    buildStart() {
      const passed = validateCSPConfig({ checkCompiledHtml: false });
      if (!passed) {
        throw new Error(
          "CSP validation failed during Vite build. " +
          "Review the output above and fix csp-config.js, index.html, or public/_headers."
        );
      }
      console.log("✓ CSP validation passed (Vite buildStart hook)");
    },
  };
}

function cspHtmlPlugin(): Plugin {
  const cspHeader = generateCSPHeader();
  return {
    name: "inject-csp-header",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.split(CSP_PLACEHOLDER).join(cspHeader);
      },
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    headers: {
      'Content-Security-Policy': generateCSPHeader()
    }
  },
  plugins: [
    cspValidationPlugin(),
    cspHtmlPlugin(),
    react(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
