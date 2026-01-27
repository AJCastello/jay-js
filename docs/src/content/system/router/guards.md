---
title: "Route Guards"
category: "System - Router"
order: 4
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
