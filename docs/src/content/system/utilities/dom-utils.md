---
articleId: 4
title: DOM Utilities
slug: utilities-dom-utils
category: Utilities
categoryId: 9
description: Utilitários DOM para renderização e referências de elementos.
---

# DOM Utilities

DOM utilities for rendering and element references.

## Render Function

```typescript
import { render } from "@jay-js/system";

// Render into target
render("#app", <MyComponent />);

// Append content
render("#list", <NewItem />, { insert: "append" });

// Prepend content
render("#notifications", <Alert />, { insert: "prepend" });

// Replace target element
render("#old-element", <NewElement />, { replace: true });

// Handle async content
await render("#app", asyncLoadComponent());
```

## Element References

```typescript
import { createRef } from "@jay-js/system";

const inputRef = createRef<HTMLInputElement>();

const Form = () => (
  <div>
    <input ref={inputRef} type="text" />
    <button onclick={() => inputRef.current?.focus()}>
      Focus Input
    </button>
  </div>
);
```

## API Reference

| Function | Description |
|----------|-------------|
| `render(target, content, options?)` | Render content to DOM |
| `createRef<T>()` | Create element reference |

## Render Options

| Option | Description |
|--------|-------------|
| `insert` | `"append"` or `"prepend"` |
| `replace` | Replace target element |

## See Also

- [Getting Started](../getting-started.md)
- [Lifecycle](../core/lifecycle.md)
