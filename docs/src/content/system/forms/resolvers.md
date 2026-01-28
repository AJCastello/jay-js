---
articleId: 3
title: Form Resolvers
slug: forms-resolvers
category: Forms
categoryId: 4
description: Use Zod ou Yup para validação de schema.
---

# Form Resolvers

Use Zod or Yup for schema validation.

## Zod Resolver

```typescript
import { handleForm, zodResolver } from "@jay-js/system";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

const form = handleForm({
  defaultValues: { email: "", password: "" },
  resolver: zodResolver(schema)
});
```

## Yup Resolver

```typescript
import { handleForm, yupResolver } from "@jay-js/system";
import * as yup from "yup";

const schema = yup.object({
  email: yup.string().email().required(),
  password: yup.string().min(8).required()
});

const form = handleForm({
  defaultValues: { email: "", password: "" },
  resolver: yupResolver(schema)
});
```

## API Reference

| Function | Description |
|----------|-------------|
| `zodResolver(schema)` | Create Zod resolver |
| `yupResolver(schema)` | Create Yup resolver |

## See Also

- [Basic Usage](./basic.md)
- [Advanced](./advanced.md)
