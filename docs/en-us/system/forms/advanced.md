---
title: "Advanced Forms"
category: "System - Forms"
order: 4
---

# Advanced Forms

Advanced form patterns and techniques.

## Custom Validation

```typescript
const form = handleForm({
  defaultValues: { username: "" },
  resolver: (values) => {
    const errors = {};
    if (values.username.length < 3) {
      errors.username = "Too short";
    }
    return { values, errors };
  }
});
```

## Async Validation

```typescript
const form = handleForm({
  defaultValues: { email: "" },
  resolver: async (values) => {
    const exists = await checkEmailExists(values.email);
    if (exists) {
      return { values, errors: { email: "Email already taken" } };
    }
    return { values, errors: {} };
  }
});
```

## See Also

- [Basic Usage](./basic.md)
- [Resolvers](./resolvers.md)
