import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Auth Service (Spring Boot + Cognito OAuth2 cookie sessions)
      // Used in development when VITE_MOCK_AUTH is not "true".
      "/auth": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
      "/oauth2": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
      "/api/me": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
      // Existing Catalog and Order proxies (unchanged)
      "/catalog-api": {
        target: "http://localhost:8082",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/catalog-api/, ""),
      },
      "/order-api": {
        target: "http://localhost:8083",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/order-api/, ""),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
