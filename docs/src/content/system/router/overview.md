---
articleId: 1
title: Router Overview
slug: router-overview
category: Router
categoryId: 5
description: Roteamento client-side com parâmetros de path, query strings e rotas aninhadas.
---

# Router

Client-side routing with path parameters, query strings, and nested routes.

## Quick Start

```typescript
import { createRouter, navigate } from "@jay-js/system";

createRouter([
  { path: "/", element: () => <Home /> },
  { path: "/about", element: () => <About /> },
  { path: "/user/:id", element: () => <UserProfile /> }
], {
  target: "#app"
});
```

## Key Features

- **Path parameters**: Extract dynamic segments from URLs
- **Nested routes**: Build complex layouts with child routes
- **Guards**: Protect routes with authentication/authorization
- **Lazy loading**: Load route components on demand

## Import

```typescript
import { createRouter, navigate, getParams, Outlet } from "@jay-js/system/router";
```

## Next Steps

- [Configuration](./configuration.md)
- [Navigation](./navigation.md)
- [Guards](./guards.md)
- [Advanced](./advanced.md)
