import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // Ensure service worker is served with correct MIME type
    middlewareMode: false,
    fs: {
      strict: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(
    Boolean,
  ),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Ensure service worker and manifest are properly served
  publicDir: "public",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    // Copy service worker to root of build
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
      },
      output: {
        // Ensure service worker ends up in root
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === "firebase-messaging-sw.js") {
            return "firebase-messaging-sw.js";
          }
          return "assets/[name]-[hash][extname]";
        },
      },
    },
  },
  // Worker configuration
  worker: {
    format: "es",
  },
  // Add proper MIME types for service worker
  define: {
    global: "globalThis",
  },
}));
