---
articleId: 1
title: "@jay-js/ui Overview"
slug: ui-overview
category: UI
categoryId: 10
description: Coleção abrangente de componentes UI reutilizáveis para o framework Jay-JS.
---

# @jay-js/ui

A comprehensive collection of reusable UI components for Jay-JS framework. This package serves as a **component registry** that can be consumed via the **Jay-JS CLI** to add individual components to your projects, similar to how [shadcn/ui](https://ui.shadcn.com) works.

## About This Package

This package contains **60+ UI components** built with:

- **@jay-js/system** - Core primitives and runtime utilities
- **Tailwind CSS** - Utility-first CSS framework
- **daisyUI** - Component library for Tailwind CSS
- **TypeScript** - Full type safety

## How It Works

Unlike traditional component libraries, `@jay-js/ui` follows a **"copy to your project"** approach:

1. **Component Registry**: This package acts as a centralized registry of all available UI components
2. **CLI Integration**: The `@jay-js/cli` downloads components directly from the GitHub repository
3. **Local Installation**: Components are copied to your `src/components/ui/` directory
4. **Full Control**: You own the components and can customize them as needed

## Key Advantages

| Feature | Benefit |
|---------|---------|
| **No runtime dependency** | Components are part of your codebase |
| **Full customization** | Modify any component to fit your needs |
| **Tree-shaking friendly** | Only include what you use |
| **Type-safe** | Full TypeScript support |
| **Consistent design** | Built on daisyUI design system |

## Quick Start

```bash
# Add a component to your project (no global install required)
npx @jay-js/cli add ui alert

# Components are installed to src/components/ui/
```

## Styling

All components use:

- **Tailwind CSS classes** for styling
- **daisyUI components** for consistent design
- **Customizable CSS classes** via `className` prop
- **Tailwind Merge** for intelligent class merging

## Next Steps

- [Installation](./installation.md) - Set up the CLI and add components
- [Usage](./usage.md) - Learn how to use installed components
- [Components List](./components-list.md) - Browse available components
- [Handlers](./handlers.md) - UI control functions
