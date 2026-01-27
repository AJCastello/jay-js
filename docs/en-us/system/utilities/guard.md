---
title: "Guard - Permissions"
category: "System - Utilities"
order: 3
---

# Guard - Permissions

Permission-based access control system.

## Basic Usage

```typescript
import { definePermissions, hasPermission } from "@jay-js/system";

// Define permissions for a role
const userPermissions = definePermissions("user", "articles")
  .allow(["read", "comment"])
  .forbid(["edit", "delete"])
  .save();

// Check permissions
const result = hasPermission(userPermissions, "user", "articles", "read");
if (result.granted) {
  // Allow the action
}
```

## API Reference

| Function | Description |
|----------|-------------|
| `definePermissions(role, subject)` | Define permissions |
| `hasPermission(perms, role, subject, action)` | Check permission |

## See Also

- [Router Guards](../router/guards.md)
