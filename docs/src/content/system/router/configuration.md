---
articleId: 2
title: Router Configuration
slug: router-configuration
category: Router
categoryId: 5
description: Configure rotas e opções do router.
---

# Router Configuration

Configure routes and router options.

## Basic Configuration

```typescript
import { createRouter } from "@jay-js/system";

createRouter([
  { path: "/", element: () => <Home /> },
  { path: "/about", element: () => <About /> }
], {
  target: "#app",
  onError: (error) => {
    if (error.cause === "no-match") {
      navigate("/404");
    }
  }
});
```

## Route Definition

```typescript
interface Route {
  path: string;
  element: () => JSX.Element;
  layout?: boolean;
  children?: Route[];
}
```

## Nested Routes

```typescript
import { Outlet } from "@jay-js/system";

createRouter([
  {
    path: "/admin",
    element: () => <AdminLayout><Outlet /></AdminLayout>,
    layout: true,
    children: [
      { path: "/dashboard", element: () => <Dashboard /> },
      { path: "/users", element: () => <UsersList /> }
    ]
  }
], { target: "#app" });
```

## API Reference

| Option | Description |
|--------|-------------|
| `target` | Target selector for rendering |
| `onError` | Error handler for route errors |

## See Also

- [Navigation](./navigation.md)
- [Outlet Component](./advanced.md)
