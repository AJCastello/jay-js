---
articleId: 2
title: Getting Started
slug: system-getting-started
category: System
categoryId: 1
description: Guia para configurar e criar sua primeira aplicação com @jay-js/system.
---

# Getting Started

This guide will help you set up and create your first application with `@jay-js/system`.

## Installation

Install the core package:

```bash
npm install @jay-js/system
```

## Project Setup

### TypeScript Configuration

Configure `tsconfig.json` for JSX/TSX support:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@jay-js/system",
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler"
  }
}
```

### Vite Configuration

If using Vite, configure `vite.config.ts`:

```typescript
import { defineConfig } from "vite";

export default defineConfig({
  esbuild: {
    jsxImportSource: "@jay-js/system"
  }
});
```

## Your First Component

Create a simple component using JSX:

```tsx
// src/App.tsx
import { state } from "@jay-js/system";

export const App = () => {
  const count = state(0);

  return (
    <div>
      <h1>Hello Jay JS!</h1>
      <p>Count: {() => count.value}</p>
      <button onclick={() => count.set(c => c + 1)}>
        Increment
      </button>
    </div>
  );
};
```

## Rendering Your App

Use the `render` utility to mount your application:

```typescript
// src/main.ts
import { render } from "@jay-js/system";
import { App } from "./App";

render("#app", <App />);
```

## HTML Entry Point

Create your `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Jay JS App</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

## Run Your App

Start the development server:

```bash
npm run dev
```

## Next Steps

Now that you have a basic app running, explore more features:

- [JSX Runtime & Components](./core/jsx-runtime.md)
- [State Management](./state/overview.md)
- [Routing](./router/overview.md)
- [Forms](./forms/overview.md)
- [Data Fetching](./data-fetching/query.md)
