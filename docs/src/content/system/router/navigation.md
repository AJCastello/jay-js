---
articleId: 3
title: Navigation
slug: router-navigation
category: Router
categoryId: 5
description: Navegue programaticamente e acesse parâmetros de rota.
---

# Navigation

Navigate programmatically and access route parameters.

## Programmatic Navigation

```typescript
import { navigate } from "@jay-js/system";

// Simple navigation
navigate("/about");

// With parameters
navigate("/user/123");

// With query string
navigate("/search?q=jayjs");
```

## Route Parameters

```typescript
import { getParams } from "@jay-js/system";

// Route: /user/:id
const { id } = getParams(); // { id: "123" }

// Route: /post/:postId/comment/:commentId
const { postId, commentId } = getParams();
```

## API Reference

| Function | Description |
|----------|-------------|
| `navigate(path)` | Navigate to a route |
| `getParams()` | Get current route parameters |

## See Also

- [Configuration](./configuration.md)
- [Guards](./guards.md)
