---
articleId: 2
title: Basic State
slug: state-basic
category: State
categoryId: 6
description: Crie e gerencie estado reativo com state().
---

# Basic State

Create and manage reactive state with `state()`.

## Creating State

```typescript
import { state } from "@jay-js/system";

const counter = state(0);
const user = state({ name: "John", age: 30 });
const items = state<string[]>([]);
```

## Accessing State

Use `.value` to read state:

```typescript
console.log(counter.value); // 0
console.log(user.value.name); // "John"
```

## Updating State

Use `.set()` to update state:

```typescript
// Direct value
counter.set(5);

// Updater function
counter.set(c => c + 1);

// Object mutation
user.value.age = 31; // Tracked automatically
```

## Subscriptions

Subscribe to state changes:

```typescript
// Add subscription
counter.sub("my-logger", (value) => {
  console.log("Counter:", value);
});

// Remove subscription
counter.unsub("my-logger");
```

## API Reference

| Method | Description |
|--------|-------------|
| `state.value` | Get or set state value |
| `state.set(value)` | Update state with new value |
| `state.set(fn)` | Update state with updater function |
| `state.sub(id, fn)` | Subscribe to state changes |
| `state.unsub(id)` | Unsubscribe from changes |

## See Also

- [Derived State](./derived.md)
- [Effects](./effect.md)
