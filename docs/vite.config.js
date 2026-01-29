import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite";
import { contentConfigPlugin } from "@jay-js/static/vite-plugin";
import { jayJsDevtools } from "@jay-js/devtools/plugin";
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