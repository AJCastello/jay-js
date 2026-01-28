---
articleId: 2
title: Theme Configuration
slug: theme-configuration
category: Theme
categoryId: 8
description: Configure temas e comportamento.
---

# Theme Configuration

Configure themes and behavior.

## Basic Configuration

```typescript
import { themeDefineOptions, initTheme } from "@jay-js/system";

themeDefineOptions({
  target: document.documentElement,
  saveToLocalStorage: true,
  defaultTheme: "light",
  defaultDarkTheme: "dark",
  useAsDataset: true
});

initTheme();
```

## Custom Themes

```typescript
themeDefineOptions({
  themes: [
    { id: "default", light: "light", dark: "dark" },
    { id: "forest", light: "forest-light", dark: "forest-dark" },
    { id: "ocean", light: "ocean-light", dark: "ocean-dark" }
  ],
  defaultTheme: "light",
  defaultDarkTheme: "dark"
});
```

## Usage

```typescript
import { setTheme, toggleThemeMode, getCurrentTheme } from "@jay-js/system";

// Set theme
setTheme("dark");
setTheme("forest");
setTheme("ocean", "dark");

// Toggle mode
toggleThemeMode();

// Get current theme
const { theme, mode } = getCurrentTheme();
```

## API Reference

| Function | Description |
|----------|-------------|
| `themeDefineOptions(options)` | Configure theme system |
| `initTheme()` | Initialize theme |
| `setTheme(theme, mode?)` | Set theme |
| `toggleThemeMode()` | Toggle light/dark |
| `getCurrentTheme()` | Get current theme state |

## See Also

- [Overview](./overview.md)
