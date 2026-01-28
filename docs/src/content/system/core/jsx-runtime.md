---
articleId: 1
title: JSX Runtime
slug: core-jsx-runtime
category: Core
categoryId: 2
description: Suporte nativo a JSX/TSX com a factory Base e suporte a Fragment.
---

# JSX Runtime

Native JSX/TSX support with the `Base` factory and `Fragment` support. The JSX runtime is integrated into `@jay-js/system` for seamless component development.

## Configuration

### TypeScript Setup

Configure `tsconfig.json`:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@jay-js/system"
  }
}
```

### Vite Setup

Configure `vite.config.ts`:

```typescript
import { defineConfig } from "vite";

export default defineConfig({
  esbuild: {
    jsxImportSource": "@jay-js/system"
  }
});
```

## Creating Components

### Simple Components

```tsx
const Greeting = () => <h1>Hello Jay JS</h1>;
```

### Components with Props

```tsx
interface ButtonProps {
  label: string;
  onclick: () => void;
}

const Button = ({ label, onclick }: ButtonProps) => (
  <button onclick={onclick}>{label}</button>
);
```

## Fragments

Use `Fragment` for multiple root elements:

```tsx
import { Fragment } from "@jay-js/system";

const List = () => (
  <Fragment>
    <li>Item 1</li>
    <li>Item 2</li>
  </Fragment>
);

// Shorthand syntax
const List2 = () => (
  <>
    <li>Item 1</li>
    <li>Item 2</li>
  </>
);
```

## Reactive Props

Props can be functions that automatically update when state changes:

```tsx
import { state } from "@jay-js/system";

const count = state(0);

const Counter = () => (
  <div>
    <span className={() => count.value > 5 ? "high" : "low"}>
      Count: {() => count.value}
    </span>
    <button onclick={() => count.set(c => c + 1)}>+</button>
  </div>
);
```

**Note**: Wrap reactive values in functions (`() => count.value`) to enable automatic updates.

## API Reference

| Function | Description |
|----------|-------------|
| `Base(tag, props, ...children)` | Creates DOM elements (used by JSX transform) |
| `Fragment` | Component for grouping elements without wrapper |

## Best Practices

1. **Use TypeScript**: Get full type safety for props and children
2. **Reactive props**: Wrap state access in functions for automatic updates
3. **Fragment over divs**: Use `<>...</>` when you don't need a wrapper element
4. **Component naming**: Use PascalCase for component names

## See Also

- [Components](./components.md) - Advanced component patterns
- [Lifecycle](./lifecycle.md) - Component lifecycle hooks
- [State Management](../state/overview.md) - Reactive state for components
