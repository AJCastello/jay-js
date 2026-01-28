---
articleId: 2
title: i18n Configuration
slug: i18n-configuration
category: i18n
categoryId: 7
description: Configure idiomas e locale padrão.
---

# i18n Configuration

Configure languages and default locale.

## Setup

```typescript
import { i18nDefineOptions, initLanguage } from "@jay-js/system";

i18nDefineOptions({
  languages: [
    {
      code: "en",
      data: {
        greeting: "Hello",
        farewell: "Goodbye"
      }
    },
    {
      code: "pt",
      data: {
        greeting: "Olá",
        farewell: "Tchau"
      }
    }
  ],
  defaultLocale: "en"
});

initLanguage();
```

## API Reference

| Function | Description |
|----------|-------------|
| `i18nDefineOptions(options)` | Define available languages |
| `initLanguage()` | Initialize i18n system |

## See Also

- [Usage](./usage.md)
- [Advanced](./advanced.md)
