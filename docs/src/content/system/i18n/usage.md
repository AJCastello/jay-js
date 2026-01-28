---
articleId: 3
title: i18n Usage
slug: i18n-usage
category: i18n
categoryId: 7
description: Use traduções na sua aplicação.
---

# i18n Usage

Use translations in your application.

## Getting Translations

```typescript
import { getI18n } from "@jay-js/system";

const t = getI18n<{ greeting: string; farewell: string }>();

console.log(t("greeting")); // "Hello" (or current language)
```

## Changing Language

```typescript
import { setLanguage } from "@jay-js/system";

setLanguage("pt");
console.log(t("greeting")); // "Olá"
```

## API Reference

| Function | Description |
|----------|-------------|
| `getI18n<T>()` | Get translation function |
| `setLanguage(code)` | Switch to a language |

## See Also

- [Configuration](./configuration.md)
- [Advanced](./advanced.md)
