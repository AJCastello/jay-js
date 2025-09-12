# @jay-js/vite-plugin-hmr

Hot Module Replacement plugin for Jay JS framework with Vite development server.

## Features

- 🔥 **Hot Module Replacement** for Jay JS components
- 🔄 **State Preservation** during updates
- 📜 **Scroll Position Preservation** 
- 🎯 **Lifecycle Integration** with onmount/onunmount hooks
- 🛠️ **Developer Experience** with detailed logging
- ⚡ **Fast Development** without full page reloads

## Installation

```bash
npm install @jay-js/vite-plugin-hmr --save-dev
```

## Usage

### Basic Setup

Add the plugin to your `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import { jayJsViteStatic } from '@jay-js/static';
import { jayJsHMR } from '@jay-js/vite-plugin-hmr';

export default defineConfig({
  plugins: [
    jayJsViteStatic({ 
      contentPath: 'src/content' 
    }),
    jayJsHMR({
      preserveState: true,
      preserveScroll: true,
      logLevel: 'info'
    })
  ]
});
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `preserveState` | `boolean` | `true` | Preserve component state during updates |
| `preserveScroll` | `boolean` | `false` | Preserve scroll position during updates |
| `logLevel` | `'silent' \| 'info' \| 'warn' \| 'error'` | `'info'` | Console logging level |
| `include` | `string \| string[]` | `['**/*.ts', '**/*.js']` | Files to include for HMR |
| `exclude` | `string \| string[]` | `['**/node_modules/**', '**/dist/**']` | Files to exclude from HMR |

### Advanced Configuration

```typescript
jayJsHMR({
  preserveState: true,
  preserveScroll: true,
  logLevel: 'info',
  include: ['src/**/*.ts', 'components/**/*.js'],
  exclude: ['**/test/**', '**/node_modules/**']
})
```

## How It Works

The plugin automatically detects Jay JS components by looking for:

- Imports from `@jay-js/system`, `@jay-js/elements`, or `@jay-js/ui`
- Usage of `Base()`, `State()`, `render()` functions
- Lifecycle hooks like `onmount:` and `onunmount:`

When a component file changes, the plugin:

1. **Captures State** - Saves current component state and form values
2. **Replaces Component** - Updates the component in place
3. **Restores State** - Reapplies saved state to the new component
4. **Maintains Scroll** - Preserves scroll position (if enabled)

## Component Requirements

For optimal HMR experience, structure your components like this:

```typescript
import { Base, State } from '@jay-js/system';
import { render } from '@jay-js/elements';

const MyComponent = () => {
  const count = State(0);
  
  return Base({
    tag: 'div',
    children: [
      Base({
        tag: 'p',
        text: `Count: ${count.get()}`
      }),
      Base({
        tag: 'button',
        text: 'Increment',
        onclick: () => count.set(count.get() + 1),
        onmount: () => console.log('Component mounted'),
        onunmount: () => console.log('Component unmounted')
      })
    ]
  });
};

export default MyComponent;
```

## State Preservation

The plugin automatically preserves:

- **Jay JS State** - Values from `State()` calls
- **Form Inputs** - Input values, checkboxes, radio buttons
- **Select Options** - Selected options in dropdowns

## Lifecycle Integration

Works seamlessly with Jay JS lifecycle hooks:

```typescript
const component = Base({
  tag: 'div',
  onmount: () => {
    // Called when component mounts (including after HMR)
    console.log('Component ready');
  },
  onunmount: () => {
    // Called before component is replaced during HMR
    console.log('Component cleanup');
  }
});
```

## Debugging

Enable detailed logging to troubleshoot HMR issues:

```typescript
jayJsHMR({
  logLevel: 'info' // Shows component registration and updates
})
```

Console output will show:
- Component registration
- HMR updates
- State capture/restore
- Error messages

## Limitations

- Only works with Vite development server
- Requires Jay JS components to follow standard patterns
- Cannot preserve complex object references
- Limited support for dynamic imports

## Example

See the `examples/` directory for a complete working example:

```bash
cd examples/
npm install
npm run dev
```

Then open `basic-component.ts` and try modifying:
- Button text or colors
- Component styling
- State default values
- Adding new elements

Watch as the component updates instantly while preserving your state!

## Troubleshooting

### HMR Not Working

1. **Check Vite Config**: Ensure HMR is enabled in Vite
```typescript
export default defineConfig({
  server: { hmr: true },
  plugins: [jayJsHMR()]
});
```

2. **Check Component Detection**: Enable info logging to see if components are detected
```typescript
jayJsHMR({ logLevel: 'info' })
```

3. **Check Browser Console**: Look for HMR registration and update messages

### State Not Preserved

- Ensure `preserveState: true` in plugin options
- Check that your State objects use the Jay JS `State()` function
- Verify component follows standard Jay JS patterns

### Full Page Reload Instead of HMR

- Check that files match include/exclude patterns
- Ensure component uses Jay JS imports (`@jay-js/system`, `@jay-js/elements`)
- Look for TypeScript or syntax errors that prevent HMR

## Contributing

This plugin is part of the Jay JS framework. See the main [Jay JS repository](https://github.com/jay-js/jay-js) for contribution guidelines.

## License

MIT