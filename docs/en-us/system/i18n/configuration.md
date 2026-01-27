---
title: "i18n Configuration"
category: "System - i18n"
order: 2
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
