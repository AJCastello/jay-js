---
articleId: 1
title: Internationalization Overview
slug: i18n-overview
category: i18n
categoryId: 7
description: Internacionalização com troca dinâmica de locale.
---

# Internationalization (i18n)

Internationalization with dynamic locale switching.

## Quick Start

```typescript
import { i18nDefineOptions, initLanguage, getI18n, setLanguage } from "@jay-js/system";

i18nDefineOptions({
  languages: [
    { code: "en", data: { greeting: "Hello" } },
    { code: "pt", data: { greeting: "Olá" } }
  ],
  defaultLocale: "en"
});

initLanguage();

const t = getI18n<{ greeting: string }>();
t("greeting"); // "Hello"
setLanguage("pt");
t("greeting"); // "Olá"
```

## Key Features

- **Multiple languages**: Support for any number of locales
- **Dynamic switching**: Change language at runtime
- **Nested keys**: Organize translations hierarchically
- **Type-safe**: TypeScript support for translation keys

## Import

```typescript
import { i18nDefineOptions, initLanguage, getI18n, setLanguage } from "@jay-js/system/i18n";
```

## Next Steps

- [Configuration](./configuration.md)
- [Usage](./usage.md)
- [Advanced](./advanced.md)
