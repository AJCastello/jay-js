---
title: "Advanced Routing"
category: "System - Router"
order: 5
---

# Advanced Routing

Advanced routing patterns and techniques.

## Outlet Component

Use `Outlet` to render nested routes:

```typescript
import { Outlet } from "@jay-js/system";

const Layout = () => (
  <div>
    <nav>Navigation</nav>
    <main>
      <Outlet />
    </main>
  </div>
);
```

## Lazy Loading

```typescript
import { Lazy } from "@jay-js/system";

createRouter([
  {
    path: "/dashboard",
    element: Lazy({
      module: "Dashboard",
      import: () => import("./Dashboard")
    })
  }
], { target: "#app" });
```

## See Also

- [Lazy Loading](../utilities/lazy.md)
- [Configuration](./configuration.md)
