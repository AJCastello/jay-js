import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite";
import { jayJsViteStatic } from "@jay-js/static/vite-plugin";
// import { jayJsHMR } from "@jay-js/vite-plugin-hmr";
import path from "path";

export default defineConfig({
  plugins: [
    tailwindcss(),
    jayJsViteStatic({
      contentPath: path.resolve(__dirname, "./src/content")
    }),
    // jayJsHMR({
    //   preserveState: true,
    //   preserveScroll: true,
    //   logLevel: 'info',
    //   include: ['src/**/*.ts', 'src/**/*.js'],
    //   exclude: ['**/node_modules/**', '**/dist/**', '**/*.test.*']
    // })
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    hmr: {
      port: 5174
    }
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