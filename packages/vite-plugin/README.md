# @jay-js/vite-plugin

Official Vite plugin for Jay JS framework. Provides JSX transformation, Hot Module Replacement (HMR), and development optimizations.

## Installation

```bash
npm install @jay-js/vite-plugin --save-dev
# or
bun add @jay-js/vite-plugin -d
```

## Usage

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import { jayJs } from '@jay-js/vite-plugin';

export default defineConfig({
  plugins: [
    jayJs({
      // Enable HMR (default: true in development)
      hmr: true,

      // Enable granular HMR based on component signature (default: true)
      hmrGranular: true,
    })
  ]
});
```

## Features

### Hot Module Replacement (HMR)

Real HMR support for Jay JS components. When you modify a component, only that component updates in-place without losing application state or requiring navigation.

```tsx
// Components are automatically wrapped for HMR
function Counter() {
  const [count, setCount] = createState(0);

  return (
    <button onClick={() => setCount(count() + 1)}>
      Count: {count()}
    </button>
  );
}
```

### Granular Updates

With `hmrGranular: true`, the plugin uses component signatures to detect actual changes. If only whitespace or comments change, the component won't re-render.

## How It Works

The plugin transforms your components at build time:

```javascript
// Before
function MyComponent(props) {
  return <div>{props.name}</div>;
}

// After (simplified)
const _MyComponent_Original = (props) => <div>{props.name}</div>;
const MyComponent = $$component(registry, "file:MyComponent", _MyComponent_Original);

if (import.meta.hot) {
  $$refresh(import.meta.hot, registry);
}
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `hmr` | `boolean` | `true` (dev) | Enable HMR support |
| `hmrGranular` | `boolean` | `true` | Use signature-based granular updates |

## Integration with DevTools

For debugging capabilities (inspector, state panel), use `@jay-js/devtools` alongside this plugin:

```javascript
import { jayJs } from '@jay-js/vite-plugin';
import { jayJsDevtools } from '@jay-js/devtools/plugin';

export default defineConfig({
  plugins: [
    jayJs(),           // Build tooling (HMR)
    jayJsDevtools(),   // Debug tooling (inspector)
  ]
});
```

## License

MIT
