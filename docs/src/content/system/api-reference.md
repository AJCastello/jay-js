---
articleId: 3
title: API Reference
slug: system-api-reference
category: System
categoryId: 1
description: Referência completa da API do @jay-js/system.
---

# API Reference

Complete API reference for @jay-js/system.

## Core

| Function/Component | Description |
|-------------------|-------------|
| `Base(tag, props, children)` | JSX factory function |
| `Fragment` | Fragment component |

## State

| Function | Description |
|----------|-------------|
| `state(initial)` | Create reactive state |
| `derived(fn)` | Create derived state |
| `effect(fn)` | Create reactive effect |

## Router

| Function | Description |
|----------|-------------|
| `createRouter(routes, options)` | Create router |
| `navigate(path)` | Navigate to route |
| `getParams()` | Get route parameters |
| `Outlet` | Nested route outlet |

## Forms

| Function | Description |
|----------|-------------|
| `handleForm(options)` | Create form instance |
| `zodResolver(schema)` | Zod validation resolver |
| `yupResolver(schema)` | Yup validation resolver |

## i18n

| Function | Description |
|----------|-------------|
| `i18nDefineOptions(options)` | Define i18n options |
| `initLanguage()` | Initialize i18n |
| `getI18n<T>()` | Get translation function |
| `setLanguage(code)` | Switch language |

## Data Fetching

| Function | Description |
|----------|-------------|
| `query(key, fetcher, options?)` | Create query |
| `mutation(fetcher, options?)` | Create mutation |

## Theme

| Function | Description |
|----------|-------------|
| `themeDefineOptions(options)` | Configure themes |
| `initTheme()` | Initialize theme |
| `setTheme(theme, mode?)` | Set theme |
| `toggleThemeMode()` | Toggle light/dark |
| `getCurrentTheme()` | Get current theme |

## Utilities

| Function | Description |
|----------|-------------|
| `each(getter, key, renderFn)` | Render reactive list |
| `Lazy(options, loader?)` | Lazy load module |
| `definePermissions(role, subject)` | Define permissions |
| `hasPermission(perms, role, subject, action)` | Check permission |
| `render(target, content, options?)` | Render to DOM |
| `createRef<T>()` | Create element reference |

## TypeScript Types

All functions and components include comprehensive TypeScript definitions for full type safety.

## Import Paths

```typescript
// Individual imports (recommended for tree-shaking)
import { state } from "@jay-js/system/state";
import { createRouter } from "@jay-js/system/router";
import { handleForm } from "@jay-js/system/forms";
import { query } from "@jay-js/system/query";
import { render } from "@jay-js/system/utils";

// Main package import
import { state, createRouter, handleForm } from "@jay-js/system";
```
