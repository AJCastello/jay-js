---
title: "Each - List Rendering"
category: "System - Utilities"
order: 1
---

# Each - List Rendering

Reactive list rendering with efficient keyed updates.

## Basic Usage

```typescript
import { each, state } from "@jay-js/system";

const items = state([
  { id: 1, name: "Item 1" },
  { id: 2, name: "Item 2" }
]);

// each(getter, keySelector, renderFn)
const listFragment = each(
  () => items.value,
  "id",
  (item) => <div>{item.name}</div>
);

document.body.appendChild(listFragment);

// Updates automatically when items change
items.set(current => [...current, { id: 3, name: "Item 3" }]);
```

## API Reference

| Function | Description |
|----------|-------------|
| `each(getter, key, renderFn)` | Render reactive list |

## Parameters

- `getter`: Function returning array
- `key`: Property name or function for keying
- `renderFn`: Function to render each item

## See Also

- [State Management](../state/overview.md)
