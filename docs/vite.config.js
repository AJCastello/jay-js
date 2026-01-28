import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite";
import { jayJsViteStatic } from "@jay-js/static/vite-plugin";
import { jayJsDevtools } from "@jay-js/devtools/plugin";
import path from "path";

export default defineConfig({
  plugins: [
    tailwindcss(),
    jayJsDevtools({
			inspector: true,
      enabled: true,
      overlay: true,
      keyboard: true,
      shortcut: "shift+alt+d",
      editor: "code"
    }),
    jayJsViteStatic({
      contentPath: path.resolve(__dirname, "./src/content")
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