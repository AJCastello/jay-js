---
title: "Lazy Loading"
category: "System - Utilities"
order: 2
---

# Lazy Loading

Dynamic module loading with automatic caching and garbage collection.

## Basic Usage

```typescript
import { Lazy } from "@jay-js/system";

const MyComponent = Lazy({
  module: "MyComponent",
  import: () => import("./MyComponent")
});

// Use in JSX
<MyComponent />
```

## With Custom Loader

```typescript
const Dashboard = Lazy({
  module: "Dashboard",
  import: () => import("./Dashboard"),
  collect: false // Prevent garbage collection
}, <div>Loading...</div>);
```

## API Reference

| Option | Description | Default |
|--------|-------------|---------|
| `module` | Module identifier | Required |
| `import` | Import function | Required |
| `collect` | Enable garbage collection | `true` |

## See Also

- [Router](../router/advanced.md)
