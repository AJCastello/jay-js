---
articleId: 4
title: Route Guards
slug: router-guards
category: Router
categoryId: 5
description: Proteja rotas com verificações de autenticação e autorização.
---

# Route Guards

Protect routes with authentication and authorization checks.

## Basic Guard

```typescript
import { createRouter, navigate } from "@jay-js/system";
import { isAuthenticated } from "./auth";

createRouter([
  {
    path: "/dashboard",
    element: () => <Dashboard />,
    guard: () => {
      if (!isAuthenticated()) {
        navigate("/login");
        return false;
      }
      return true;
    }
  }
], { target: "#app" });
```

## See Also

- [Permissions Guard](../utilities/guard.md)
- [Navigation](./navigation.md)
