---
articleId: 1
title: State Management Overview
slug: state-overview
category: State
categoryId: 6
description: Gerenciamento de estado reativo com rastreamento automático de dependências e subscriptions.
---

# State Management

Reactive state management with automatic dependency tracking and subscriptions.

## Overview

`@jay-js/system` provides three core state primitives:

- **`state()`** - Reactive state containers
- **`derived()`** - Computed values from state
- **`effect()`** - Side effects that react to state changes

## Quick Example

```typescript
import { state, derived, effect } from "@jay-js/system";

const count = state(0);
const doubled = derived(() => count.value * 2);

effect(() => {
  console.log(`Count: ${count.value}, Doubled: ${doubled.value}`);
});

count.set(5); // Logs: "Count: 5, Doubled: 10"
```

## Key Features

- **Automatic dependency tracking**: Effects and derived values track dependencies automatically
- **Fine-grained reactivity**: Only re-run what's needed
- **Simple API**: Minimal API surface with maximum power
- **TypeScript-first**: Full type safety

## Import

```typescript
import { state, derived, effect } from "@jay-js/system/state";
```

## Next Steps

- [Basic State](./basic.md) - Creating and updating state
- [Derived State](./derived.md) - Computed values
- [Effects](./effect.md) - Reactive side effects
