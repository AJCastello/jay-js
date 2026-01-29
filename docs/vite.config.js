import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite";
// Workaround: import direto do arquivo para evitar problemas com ESM exports + bun symlinks
import { contentConfigPlugin } from "../packages/static/dist/vite-plugin/index.js";
import { jayJsDevtools } from "../packages/devtools/dist/plugin/index.js";
import path from "path";

export default defineConfig({
  plugins: [
    tailwindcss(),
    jayJsDevtools({
			inspector: true,
      enabled: true,
      editor: "code-insiders"
    }),
    // Novo plugin que carrega automaticamente content.config.ts
    // e disponibiliza as coleções via virtual modules
    contentConfigPlugin({
      contentPath: path.resolve(__dirname, "./src/content"),
      configPath: path.resolve(__dirname, "./content.config.ts"),
      generateTypes: true,
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 5173
  },
  build: {
    minify: "terser",
    terserOptions: {
      format: {
        comments: false,
      },
    },
  },
});