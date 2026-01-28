---
articleId: 1
title: Query
slug: data-fetching-query
category: Data Fetching
categoryId: 3
description: Busca de dados reativa com cache, revalidação automática e suporte a retry.
---

# Query

Reactive data fetching with caching, automatic revalidation, and retry support.

## Basic Usage

```typescript
import { query } from "@jay-js/system";

const usersQuery = query("users", async (signal) => {
  const res = await fetch("/api/users", { signal });
  return res.json();
});

// Access reactive states
if (usersQuery.isLoading) console.log("Loading...");
if (usersQuery.data) console.log(usersQuery.data);

// Control methods
usersQuery.refetch();
usersQuery.invalidate();
```

## With Options

```typescript
const todosQuery = query("todos", fetchTodos, {
  staleTime: 5000,
  cacheTime: 300000,
  refetchOnFocus: true,
  retry: 3
});
```

## API Reference

| Property/Method | Description |
|----------------|-------------|
| `isLoading` | Loading state |
| `data` | Query data |
| `error` | Error if failed |
| `refetch()` | Manually refetch |
| `invalidate()` | Invalidate cache |

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `staleTime` | Time before data is stale | `0` |
| `cacheTime` | Time to keep cache | `300000` |
| `refetchOnFocus` | Refetch on window focus | `false` |
| `retry` | Number of retries | `0` |

## See Also

- [Mutation](./mutation.md)
- [Advanced](./advanced.md)
