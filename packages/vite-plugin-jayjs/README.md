# @jay-js/vite-plugin-reactive

Vite plugin for automatic reactive state transformation in Jay JS framework.

## Overview

This plugin automatically detects state access (`.value`) in your Jay JS components and transforms them into reactive subscriptions at compile time, eliminating the need for manual wrappers and improving performance.

## Features

- ✅ **Automatic Transformation**: Detects and wraps state access with `Values()`
- ✅ **Zero Runtime Overhead**: Transformations happen at compile time
- ✅ **Smart Detection**: Only transforms reactive properties, skips event handlers
- ✅ **Lifecycle Management**: Automatic cleanup on component unmount
- ✅ **Source Maps**: Preserve original source locations for debugging
- ✅ **Caching**: Fast rebuilds with transformation caching

## Installation

```bash
npm install @jay-js/vite-plugin-reactive --save-dev
```

## Usage

### Vite Configuration

Add the plugin to your `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import jayJsReactive from '@jay-js/vite-plugin-reactive';

export default defineConfig({
  plugins: [
    jayJsReactive({
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['node_modules/**'],
      debug: false
    })
  ]
});
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `include` | `string[]` | `['**/*.ts', '**/*.tsx']` | File patterns to include |
| `exclude` | `string[]` | `['node_modules/**', 'dist/**']` | File patterns to exclude |
| `debug` | `boolean` | `false` | Enable debug logging |

## How It Works

### Before (Your Code)

```typescript
import { Box } from '@jay-js/elements';
import { State } from '@jay-js/system';

export function Counter() {
  const count = State(0);

  return Box({
    children: `Count: ${count.value}`,
    className: count.value > 5 ? 'high' : 'low'
  });
}
```

### After (Transformed Automatically)

```typescript
import { Box } from '@jay-js/elements';
import { State, Values } from '@jay-js/system';

export function Counter() {
  const count = State(0);

  return Box({
    children: Values(() => `Count: ${count.value}`),
    className: Values(() => count.value > 5 ? 'high' : 'low')
  });
}
```

## Transformation Rules

### ✅ Transformed Properties

- `children`
- `className`
- `style` properties
- `dataset` properties
- HTML attributes (`id`, `title`, `placeholder`, etc.)

### ❌ NOT Transformed

- Event handlers (`onclick`, `oninput`, `onchange`, etc.)
- Lifecycle hooks (`onmount`, `onunmount`)
- Non-reactive properties

### Examples

#### Template Literals

```typescript
// Your code
children: `Hello ${name.value}!`

// Transformed to
children: Values(() => `Hello ${name.value}!`)
```

#### Conditional Expressions

```typescript
// Your code
className: isDark.value ? 'dark' : 'light'

// Transformed to
className: Values(() => isDark.value ? 'dark' : 'light')
```

#### Object Properties

```typescript
// Your code
style: {
  width: `${width.value}px`,
  height: `${height.value}px`
}

// Transformed to
style: {
  width: Values(() => `${width.value}px`),
  height: Values(() => `${height.value}px`)
}
```

#### Arrays

```typescript
// Your code
children: items.value.map(item => Box({ children: item.name }))

// Transformed to
children: Values(() => items.value.map(item => Box({ children: item.name })))
```

#### Multiple States

```typescript
// Your code
children: `${firstName.value} ${lastName.value}`

// Transformed to (single subscription to both states)
children: Values(() => `${firstName.value} ${lastName.value}`)
```

## Lifecycle Management

The plugin automatically manages subscriptions:

```typescript
// When the component is mounted
onmount() {
  // Subscriptions are created automatically
}

// When the component is unmounted
onunmount() {
  // All subscriptions are cleaned up automatically
  // No memory leaks!
}
```

## Performance

### Compile-Time Optimization

- Transformations happen during build, not at runtime
- Zero overhead for non-reactive code
- Cached transformations for fast rebuilds

### Runtime Efficiency

- Fine-grained reactivity (only updates what changed)
- Automatic subscription cleanup (no memory leaks)
- Minimal overhead compared to manual subscriptions

## Debugging

### Enable Debug Mode

```typescript
jayJsReactive({
  debug: true
})
```

Output:
```
[Transform] Property "children" wrapped with Values()
[Transform] Property "className" wrapped with Values()
[Cache Hit] /src/components/Counter.ts
```

### Source Maps

The plugin generates source maps, so your original code appears in browser DevTools.

## Advanced Usage

### Custom State Access Patterns

The plugin detects:
- Direct access: `state.value`
- In template literals: `` `${state.value}` ``
- In expressions: `state.value > 5`
- In function calls: `formatNumber(count.value)`
- Nested access: `user.value.name`

### Exclusions

To skip transformation for specific files, use the `exclude` option:

```typescript
jayJsReactive({
  exclude: [
    'node_modules/**',
    'src/lib/**',  // Skip lib folder
    '**/*.test.ts' // Skip test files
  ]
})
```

## TypeScript Support

The plugin is written in TypeScript and includes full type definitions.

## Compatibility

- Vite: ^5.0.0 || ^6.0.0
- Jay JS: ^4.0.0
- TypeScript: ^5.0.0

## Troubleshooting

### Transformations Not Applied

1. Check that files match `include` patterns
2. Verify files are not in `exclude` patterns
3. Ensure imports from `@jay-js/elements` or `@jay-js/ui` exist
4. Enable `debug: true` to see transformation logs

### Source Maps Not Working

Make sure `sourceMaps: true` in your `vite.config.ts`:

```typescript
export default defineConfig({
  build: {
    sourcemap: true
  }
})
```

## License

MIT

## Contributing

Contributions are welcome! Please see the main repository for guidelines.

## Related

- [@jay-js/system](../system) - Core state management
- [@jay-js/elements](../elements) - Base elements
- [Jay JS Documentation](../../docs)
