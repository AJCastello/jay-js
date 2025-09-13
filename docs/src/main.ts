import "./styles/globals.css";
import "./styles/fscroll.css";
import { i18nProvider, initTheme, resolvedRoutes, render } from "@jay-js/system";
import i18nConfig from "./locales/config";
import { Routes } from "./routes/routes";
import { TestHMRComponent } from "../test-hmr-component";

initTheme();
i18nProvider(Routes, i18nConfig);

// Test HMR Component - Remove this after testing
if (import.meta.env.DEV) {
  const testContainer = document.createElement('div');
  testContainer.id = 'hmr-test';
  testContainer.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  `;
  document.body.appendChild(testContainer);
  
  render(TestHMRComponent(), testContainer);
  console.log("🔥 HMR Test Component loaded!");
}

export default { resolvedRoutes };

setTimeout(() => {
	console.log(resolvedRoutes);
}, 3000);
