---
articleId: 2
title: Basic Form Usage
slug: forms-basic
category: Forms
categoryId: 4
description: Crie e gerencie formulários com validação.
---

# Basic Form Usage

Create and manage forms with validation.

## Creating a Form

```typescript
import { handleForm } from "@jay-js/system";

const form = handleForm({
  defaultValues: {
    username: "",
    email: ""
  }
});
```

## Registering Fields

```tsx
const LoginForm = () => {
  return (
    <form onsubmit={form.onSubmit((data) => console.log(data))}>
      <input type="text" {...form.register("username")} />
      <input type="email" {...form.register("email")} />
      <button type="submit">Submit</button>
    </form>
  );
};
```

## Handling Submission

```typescript
form.onSubmit((data) => {
  console.log("Form data:", data);
});
```

## API Reference

| Method | Description |
|--------|-------------|
| `form.register(name)` | Register a field |
| `form.onSubmit(fn)` | Handle form submission |
| `form.errors` | Access field errors |

## See Also

- [Resolvers](./resolvers.md)
- [Advanced](./advanced.md)
