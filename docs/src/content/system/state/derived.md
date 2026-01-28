---
articleId: 3
title: Derived State
slug: state-derived
category: State
categoryId: 6
description: Crie valores computados que atualizam automaticamente quando as dependências mudam.
---

# Derived State

Create computed values that automatically update when dependencies change.

## Basic Usage

```typescript
import { state, derived } from "@jay-js/system";

const count = state(0);
const doubled = derived(() => count.value * 2);

console.log(doubled.value); // 0
count.set(5);
console.log(doubled.value); // 10
```

## Multiple Dependencies

```typescript
const firstName = state("John");
const lastName = state("Doe");
const fullName = derived(() => `${firstName.value} ${lastName.value}`);

console.log(fullName.value); // "John Doe"
```

## Complex Computations

```typescript
const items = state([1, 2, 3, 4, 5]);
const total = derived(() => items.value.reduce((a, b) => a + b, 0));
const average = derived(() => total.value / items.value.length);
```

## API Reference

| Function | Description |
|----------|-------------|
| `derived(fn)` | Create derived state from computation |
| `derived.value` | Access computed value (read-only) |

## See Also

- [Basic State](./basic.md)
- [Effects](./effect.md)
