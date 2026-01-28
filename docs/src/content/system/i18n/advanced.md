---
articleId: 4
title: Advanced i18n
slug: i18n-advanced
category: i18n
categoryId: 7
description: Padrões avançados de i18n.
---

# Advanced i18n

Advanced i18n patterns.

## Nested Keys

```typescript
i18nDefineOptions({
  languages: [
    {
      code: "en",
      data: {
        user: {
          profile: {
            title: "Profile"
          }
        }
      }
    }
  ]
});

const t = getI18n();
t("user.profile.title"); // "Profile"
```

## Interpolation

Use external libraries for interpolation as needed.

## See Also

- [Configuration](./configuration.md)
- [Usage](./usage.md)
