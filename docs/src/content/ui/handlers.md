---
articleId: 5
title: Handlers
slug: ui-handlers
category: UI
categoryId: 10
description: Funções utilitárias para controle imperativo de componentes UI.
---

# Handlers

Utility functions for imperative control of UI components.

## Overview

The `@jay-js/ui` package includes **handler functions** for programmatic control of UI components like modals, drawers, and toasts.

> **Note**: In Jay JS, we use the `handle*` naming convention instead of `use*` to make it explicit that these are **not React Hooks** and can be called freely in any context.

## Available Handlers

| Handler | Description |
|---------|-------------|
| `handleModal` | Control modal open/close state |
| `handleDrawer` | Control drawer open/close state |
| `handleToast` | Manage toast notifications |

---

## handleModal

Control modal dialogs programmatically:

```typescript
import { handleModal } from '@jay-js/ui';

// Create modal controller
const modal = handleModal({ modalId: 'my-modal' });

// Open the modal
modal.open();

// Close the modal
modal.close();

// Toggle state
modal.toggle();
```

### Usage in Components

```tsx
import { handleModal } from '@jay-js/ui';
import { Modal, ModalBox, ModalAction } from './components/ui/modal';

const myModal = handleModal({ modalId: 'confirm-modal' });

const App = () => (
  <div>
    <button onclick={() => myModal.open()}>
      Open Modal
    </button>

    <Modal id="confirm-modal">
      <ModalBox>
        <h3>Confirm Action</h3>
        <p>Are you sure?</p>
        <ModalAction>
          <button onclick={() => myModal.close()}>Cancel</button>
          <button onclick={() => { /* confirm */ myModal.close(); }}>
            Confirm
          </button>
        </ModalAction>
      </ModalBox>
    </Modal>
  </div>
);
```

---

## handleDrawer

Control drawer/sidebar panels:

```typescript
import { handleDrawer } from '@jay-js/ui';

const drawer = handleDrawer({ drawerId: 'sidebar' });

// Open drawer
drawer.open();

// Close drawer
drawer.close();
```

### Usage Example

```tsx
import { handleDrawer } from '@jay-js/ui';
import { Drawer, DrawerContent } from './components/ui/drawer';

const sidebar = handleDrawer({ drawerId: 'main-drawer' });

const Layout = () => (
  <div>
    <button onclick={() => sidebar.toggle()}>
      ☰ Menu
    </button>

    <Drawer id="main-drawer">
      <DrawerContent>
        <nav>
          <a href="/">Home</a>
          <a href="/about">About</a>
        </nav>
      </DrawerContent>
    </Drawer>
  </div>
);
```

---

## handleToast

Manage toast notifications:

```typescript
import { handleToast } from '@jay-js/ui';

// Show toast notification
handleToast.show({
  message: 'Operation successful!',
  type: 'success',
  duration: 3000
});

// Show error toast
handleToast.show({
  message: 'Something went wrong',
  type: 'error'
});
```

### Toast Options

| Option | Type | Description |
|--------|------|-------------|
| `message` | `string` | Toast message text |
| `type` | `'success' \| 'error' \| 'warning' \| 'info'` | Toast style |
| `duration` | `number` | Auto-dismiss time (ms) |

---

## Migration from v4.x

> ⚠️ **Migration Notice**: The `use*` prefixed APIs are deprecated and will be removed in v5.0.0.

| Deprecated (v4.x) | New API (v4.3.0+) | Status |
|-------------------|-------------------|--------|
| `useModal` | `handleModal` | ⚠️ Removed in v5.0.0 |
| `useDrawer` | `handleDrawer` | ⚠️ Removed in v5.0.0 |
| `useToast` | `handleToast` | ⚠️ Removed in v5.0.0 |

### Why the Change?

The `use*` prefix is commonly associated with React Hooks, which have specific rules (can only be called at the top of components, etc.). Jay JS handlers:

- ✅ Can be called anywhere (inside callbacks, conditionals, loops)
- ✅ Can be called outside of components
- ✅ Don't follow React's "Rules of Hooks"

The `handle*` naming makes this distinction clear.

---

## See Also

- [Components List](./components-list.md) - Browse all components
- [Usage](./usage.md) - General usage guide
