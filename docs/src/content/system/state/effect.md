---
articleId: 4
title: Effects
slug: state-effect
category: State
categoryId: 6
description: Execute efeitos colaterais que re-executam automaticamente quando as dependências mudam.
---

# Effects

Run side effects that automatically re-execute when dependencies change.

## Basic Usage

```typescript
import { state, effect } from "@jay-js/system";

const count = state(0);

effect(() => {
  console.log(`Count: ${count.value}`);
});
// Logs: "Count: 0"

count.set(5);
// Logs: "Count: 5"
```

## Cleanup

Effects can return cleanup functions:

```typescript
const isTracking = state(true);

effect(() => {
  if (!isTracking.value) return;

  const interval = setInterval(() => console.log("tracking..."), 1000);

  return () => clearInterval(interval);
});
```

## Multiple Dependencies

```typescript
const user = state({ name: "John" });
const theme = state("dark");

effect(() => {
  console.log(`${user.value.name} prefers ${theme.value} theme`);
});
```

## API Reference

| Function | Description |
|----------|-------------|
| `effect(fn)` | Create reactive effect |
| Effect return value | Cleanup function (optional) |

## See Also

- [Basic State](./basic.md)
- [Derived State](./derived.md)
