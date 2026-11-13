import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: "src/main.tsx",
      name: "App",
      fileName: () => "main.min.js",
      formats: ["es"] // ESM format como los templates oficiales
    },
    rollupOptions: {
      external: [],
      output: {
        entryFileNames: "main.min.js",
        format: "es", // ESM es el formato requerido por NubeSDK
        banner: "/*! BrainDW Carousel for TiendaNube - NubeSDK */",
        footer: ""
      }
    },
    target: "es2015",
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: false // Keep console for debugging
      },
      format: {
        comments: /^!/
      }
    }
  },
  server: {
    port: 8080,
    cors: true,
    host: true
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify(
      process.env.NODE_ENV || "development"
    ),
  }
});