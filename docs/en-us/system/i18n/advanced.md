---
title: "Advanced i18n"
category: "System - i18n"
order: 4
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
