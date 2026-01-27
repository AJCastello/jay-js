---
title: "Theme Management Overview"
category: "System - Theme"
order: 1
---

# Theme Management

Theme management with dark/light mode support and multiple theme definitions.

## Quick Start

```typescript
import { themeDefineOptions, initTheme, setTheme, toggleThemeMode } from "@jay-js/system";

themeDefineOptions({
  target: document.documentElement,
  saveToLocalStorage: true,
  defaultTheme: "light",
  defaultDarkTheme: "dark",
  useAsDataset: true
});

initTheme();
```

## Key Features

- **Dark/Light modes**: Built-in mode switching
- **Multiple themes**: Define custom theme variations
- **LocalStorage**: Persist theme preference
- **System preference**: Respect OS theme

## Import

```typescript
import { 
  themeDefineOptions, 
  initTheme, 
  setTheme, 
  toggleThemeMode,
  getCurrentTheme 
} from "@jay-js/system/theme";
```

## Next Steps

- [Configuration](./configuration.md)
