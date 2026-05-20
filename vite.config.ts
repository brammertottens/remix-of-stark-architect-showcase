import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { generateCSPHeader } from "./csp-config.js";

const CSP_PLACEHOLDER = "__CSP_HEADER__";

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
