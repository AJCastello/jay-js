---
articleId: 1
title: Forms Overview
slug: forms-overview
category: Forms
categoryId: 4
description: Manipulação de formulários com suporte a validação via Yup ou Zod.
---

# Forms

Form handling with Yup or Zod validation support.

## Quick Start

```typescript
import { handleForm, zodResolver } from "@jay-js/system";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const form = handleForm({
  defaultValues: { email: "", password: "" },
  resolver: zodResolver(schema)
});
```

## Key Features

- **Schema validation**: Zod and Yup support
- **Field registration**: Simple field binding
- **Error tracking**: Per-field error messages
- **Type-safe**: Full TypeScript support

## Import

```typescript
import { handleForm, zodResolver, yupResolver } from "@jay-js/system/forms";
```

## Next Steps

- [Basic Usage](./basic.md)
- [Resolvers](./resolvers.md)
- [Advanced](./advanced.md)
