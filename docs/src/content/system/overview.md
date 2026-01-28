---
articleId: 1
title: "@jay-js/system Overview"
slug: system-overview
category: System
categoryId: 1
description: Core framework para Jay JS com JSX runtime, gerenciamento de estado, roteamento, formulários, i18n e mais.
---

# @jay-js/system

> Core framework for Jay JS with JSX runtime, state management, routing, forms, i18n and more.

## Installation

```bash
npm install @jay-js/system
```

## Overview

`@jay-js/system` is the core of Jay JS framework, providing everything you need for modern web applications:

| Module | Description |
|--------|-------------|
| [JSX Runtime](./core/jsx-runtime.md) | Native JSX/TSX support with automatic runtime |
| [State](./state/overview.md) | Reactive state management with subscriptions |
| [Router](./router/overview.md) | Client-side routing with path parameters |
| [Forms](./forms/overview.md) | Form handling with Yup/Zod validation |
| [i18n](./i18n/overview.md) | Internationalization with dynamic locale switching |
| [Query](./data-fetching/query.md) | Data fetching with caching and automatic revalidation |
| [Mutation](./data-fetching/mutation.md) | Write operations with optimistic updates |
| [Each](./utilities/each.md) | Reactive list rendering |
| [Guard](./utilities/guard.md) | Route protection and navigation guards |
| [Theme](./theme/overview.md) | Theme management (dark/light modes) |
| [Lazy](./utilities/lazy.md) | Dynamic module loading |
| [Utils](./utilities/dom-utils.md) | DOM utilities and helpers |

## Key Features

- **🚀 Reactive by default**: All state management is reactive with automatic dependency tracking
- **📦 Modular architecture**: Import only what you need for optimal bundle size
- **🎯 TypeScript-first**: Full type safety with comprehensive type definitions
- **🔄 JSX/TSX support**: Native JSX support without React dependency
- **🌐 Complete toolkit**: Everything from routing to i18n in one package

## Subpath Imports

Each module can be imported individually for tree-shaking:

```typescript
import { state, effect, derived } from "@jay-js/system/state";
import { createRouter, navigate } from "@jay-js/system/router";
import { handleForm, zodResolver } from "@jay-js/system/forms";
import { getI18n, setLanguage } from "@jay-js/system/i18n";
import { query, mutation } from "@jay-js/system/query";
import { themeDefineOptions, initTheme } from "@jay-js/system/theme";
import { render, createRef } from "@jay-js/system/utils";
```

## TypeScript Support

Full TypeScript support with comprehensive type definitions included.

## Next Steps

- [Getting Started](./getting-started.md) - Set up your first Jay JS application
- [Core Concepts](./core/jsx-runtime.md) - Learn about JSX runtime and components
- [State Management](./state/overview.md) - Understand reactive state
- [Routing](./router/overview.md) - Navigate your application
