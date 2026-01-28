---
articleId: 2
title: Installation
slug: ui-installation
category: UI
categoryId: 10
description: Aprenda a instalar e configurar componentes @jay-js/ui no seu projeto.
---

# Installation

Learn how to install and configure `@jay-js/ui` components in your project.

## Quick Install (No Global Install)

The recommended way to add components is using `npx`, which doesn't require a global installation:

```bash
# Add a single component
npx @jay-js/cli add ui alert

# Add multiple components at once
npx @jay-js/cli add ui button card modal

# Components are downloaded to src/components/ui/
```

## Global Installation (Optional)

If you prefer, you can install the CLI globally:

```bash
# Install globally with npm
npm install -g @jay-js/cli

# Or with bun
bun add -g @jay-js/cli

# Then use the shorter command
jayjs add ui alert
jayjs add ui card modal
```

## Project Requirements

Before adding UI components, ensure your project has:

### 1. Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 2. daisyUI

```bash
npm install -D daisyui@latest
```

### 3. Tailwind Configuration

Update your `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [require("daisyui")],
}
```

## Directory Structure

After adding components, your project structure will look like:

```
src/
├── components/
│   └── ui/
│       ├── alert.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── modal.tsx
│       └── ...
├── App.tsx
└── main.ts
```

## Component Dependencies

Some components have dependencies on other components. The CLI will automatically install all required dependencies.

For example, `modal` includes:
- `modal.tsx`
- `modal-action.tsx`
- `modal-backdrop.tsx`
- `modal-box.tsx`

## Updating Components

To update a component to the latest version, simply run the add command again:

```bash
npx @jay-js/cli add ui alert
# Will overwrite the existing component with the latest version
```

## Next Steps

- [Usage](./usage.md) - Learn how to use installed components
- [Components List](./components-list.md) - Browse all available components
