---
articleId: 4
title: Components List
slug: ui-components-list
category: UI
categoryId: 10
description: Lista completa de todos os 60+ componentes disponíveis em @jay-js/ui.
---

# Components List

Complete list of all 60+ components available in `@jay-js/ui`.

## Installation

Use `npx @jay-js/cli add ui <component>` to install any component.

---

## Layout & Structure

| Component | Install Command | Description |
|-----------|-----------------|-------------|
| Card | `npx @jay-js/cli add ui card` | Container with flexible content sections |
| Divider | `npx @jay-js/cli add ui divider` | Visual separator between content |
| Footer | `npx @jay-js/cli add ui footer` | Page footer component |
| Join | `npx @jay-js/cli add ui join` | Group elements together |
| Stack | `npx @jay-js/cli add ui stack` | Vertical/horizontal stacking layout |

### Card Sub-components
- `card-actions` - Card action buttons area
- `card-body` - Card content area
- `card-description` - Card description text
- `card-figure` - Card image/figure area
- `card-title` - Card title component

---

## Navigation

| Component | Install Command | Description |
|-----------|-----------------|-------------|
| Breadcrumbs | `npx @jay-js/cli add ui breadcrumbs` | Navigation breadcrumbs |
| Bottom Navigation | `npx @jay-js/cli add ui bottom-navigation` | Mobile bottom nav |
| Navbar | `npx @jay-js/cli add ui navbar` | Top navigation bar |
| Menu | `npx @jay-js/cli add ui menu` | Vertical menu list |
| Tabs | `npx @jay-js/cli add ui tabs` | Tab navigation |
| Steps | `npx @jay-js/cli add ui steps` | Progress steps indicator |

### Navigation Sub-components
- `bottom-navigation-item` - Individual nav item
- `navbar-component` - Navbar sections
- `menu-item` - Menu list item
- `menu-title` - Menu section title
- `tab-item` - Individual tab
- `step-item` - Individual step

---

## Data Display

| Component | Install Command | Description |
|-----------|-----------------|-------------|
| Alert | `npx @jay-js/cli add ui alert` | Alert/notification box |
| Avatar | `npx @jay-js/cli add ui avatar` | User avatar display |
| Badge | `npx @jay-js/cli add ui badge` | Status/count badge |
| Tooltip | `npx @jay-js/cli add ui tooltip` | Hover tooltip |
| Timeline | `npx @jay-js/cli add ui timeline` | Chronological timeline |
| Rating | `npx @jay-js/cli add ui rating` | Star rating display |
| Radial Progress | `npx @jay-js/cli add ui radial-progress` | Circular progress |
| Loading | `npx @jay-js/cli add ui loading` | Loading spinner |

### Data Display Sub-components
- `timeline-item` - Individual timeline entry
- `timeline-items` - Timeline items container

---

## Feedback

| Component | Install Command | Description |
|-----------|-----------------|-------------|
| Toast | `npx @jay-js/cli add ui toast` | Toast notifications |
| Modal | `npx @jay-js/cli add ui modal` | Modal dialog |
| Drawer | `npx @jay-js/cli add ui drawer` | Side drawer panel |

### Feedback Sub-components
- `toast-container` - Toast positioning container
- `modal-action` - Modal action buttons
- `modal-backdrop` - Modal background overlay
- `modal-box` - Modal content container
- `drawer-content` - Drawer content area
- `drawer-overlay` - Drawer background overlay

---

## Form Controls

| Component | Install Command | Description |
|-----------|-----------------|-------------|
| Text Input | `npx @jay-js/cli add ui text-input` | Text input field |
| Toggle | `npx @jay-js/cli add ui toggle` | Toggle switch |
| Kbd | `npx @jay-js/cli add ui kbd` | Keyboard shortcut display |

---

## Utilities

| Component | Install Command | Description |
|-----------|-----------------|-------------|
| Dropdown | `npx @jay-js/cli add ui dropdown` | Dropdown menu |
| Collapse | `npx @jay-js/cli add ui collapse` | Collapsible content |
| Swap | `npx @jay-js/cli add ui swap` | Content swap animation |
| Chat | `npx @jay-js/cli add ui chat` | Chat message bubbles |
| Diff | `npx @jay-js/cli add ui diff` | Side-by-side comparison |
| Indicator | `npx @jay-js/cli add ui indicator` | Badge indicator overlay |
| Resizable Splitter | `npx @jay-js/cli add ui resizable-splitter` | Resizable panels |

### Utility Sub-components
- `dropdown-content` - Dropdown menu content
- `dropdown-label` - Dropdown trigger label
- `collapse-content` - Collapsible inner content
- `collapse-title` - Collapsible trigger title
- `swap-item` - Swappable content item
- `chat-component` - Chat message component
- `diff-item` - Diff comparison item
- `diff-resizer` - Diff resize handle
- `indicator-item` - Indicator badge

---

## Adding Multiple Components

Install several components at once:

```bash
npx @jay-js/cli add ui alert card modal toast button
```

## See Also

- [Installation](./installation.md) - Setup guide
- [Usage](./usage.md) - How to use components
- [Handlers](./handlers.md) - UI control functions
