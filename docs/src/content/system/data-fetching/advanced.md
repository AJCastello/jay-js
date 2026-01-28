---
articleId: 3
title: Advanced Data Fetching
slug: data-fetching-advanced
category: Data Fetching
categoryId: 3
description: Padrões avançados para queries e mutations.
---

# Advanced Data Fetching

Advanced patterns for queries and mutations.

## Retry Logic

```typescript
const query = query("data", fetcher, {
  retry: 3,
  retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000)
});
```

## Stale Time

```typescript
const query = query("data", fetcher, {
  staleTime: 60000 // 1 minute
});
```

## Optimistic Updates

Use mutation callbacks for optimistic UI updates:

```typescript
const updateMutation = mutation(fetcher, {
  onMutate: (variables) => {
    // Update UI optimistically
  },
  onSuccess: () => {
    // Confirm update
  },
  onError: () => {
    // Rollback on error
  }
});
```

## See Also

- [Query](./query.md)
- [Mutation](./mutation.md)
