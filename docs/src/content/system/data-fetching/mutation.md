---
articleId: 2
title: Mutation
slug: data-fetching-mutation
category: Data Fetching
categoryId: 3
description: Mutações reativas para operações de escrita (POST/PUT/DELETE) com atualizações otimistas.
---

# Mutation

Reactive mutations for write operations (POST/PUT/DELETE) with optimistic updates.

## Basic Usage

```typescript
import { mutation } from "@jay-js/system";

const createUser = mutation(async (user, signal) => {
  const res = await fetch("/api/users", {
    method: "POST",
    body: JSON.stringify(user),
    signal
  });
  return res.json();
});

// Execute mutation
await createUser.mutate({ name: "John", email: "john@example.com" });

// Access states
if (createUser.isLoading) console.log("Saving...");
if (createUser.isSuccess) console.log("Saved!", createUser.data);
```

## With Cache Invalidation

```typescript
const updateUser = mutation(fetcher, {
  invalidateQueries: ["users", "user-list"],
  onSuccess: (data) => console.log("Updated:", data)
});
```

## API Reference

| Property/Method | Description |
|----------------|-------------|
| `isLoading` | Mutation loading state |
| `isSuccess` | Success state |
| `data` | Mutation result |
| `error` | Error if failed |
| `mutate(data)` | Execute mutation |

## Options

| Option | Description |
|--------|-------------|
| `invalidateQueries` | Queries to invalidate on success |
| `onSuccess` | Success callback |
| `onError` | Error callback |

## See Also

- [Query](./query.md)
- [Advanced](./advanced.md)
