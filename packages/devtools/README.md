# 🛠️ Jay JS DevTools

Development tools for Jay JS - inspector, state monitoring, query debugging and more.

## Installation

```bash
npm install @jay-js/devtools --save-dev
```

## Usage

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { jayJsDevtools } from '@jay-js/devtools';

export default defineConfig({
  plugins: [
    jayJsDevtools({
      inspector: true,
      statePanel: true,
      editor: 'code',
      activationKey: 'shift+click',
    }),
  ],
});
```

## License

MIT
