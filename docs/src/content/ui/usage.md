---
articleId: 3
title: Usage
slug: ui-usage
category: UI
categoryId: 10
description: Aprenda a usar componentes @jay-js/ui após a instalação.
---

# Usage

Learn how to use `@jay-js/ui` components after installation.

## Basic Usage

After adding a component via CLI, import and use it in your TSX files:

```tsx
import { Alert } from './components/ui/alert';

const App = () => (
  <div>
    <Alert severity="alert-info">
      This is an info alert!
    </Alert>
  </div>
);
```

## Component Props

Each component accepts props for customization:

```tsx
import { Card, CardBody, CardTitle } from './components/ui/card';

const MyCard = () => (
  <Card className="w-96">
    <CardBody>
      <CardTitle>Card Title</CardTitle>
      <p>Card content goes here</p>
    </CardBody>
  </Card>
);
```

## Integration with State

Combine UI components with `@jay-js/system` state:

```tsx
import { state } from "@jay-js/system";
import { Alert } from './components/ui/alert';

const showAlert = state(true);

const App = () => (
  <div>
    {() => showAlert.value && (
      <Alert severity="alert-success">
        Operation completed!
      </Alert>
    )}
    <button onclick={() => showAlert.set(false)}>
      Dismiss
    </button>
  </div>
);
```

## Integration with Forms

Use with `handleForm` for form components:

```tsx
import { handleForm } from "@jay-js/system";
import { TextInput } from './components/ui/text-input';
import { Button } from './components/ui/button';

const form = handleForm({
  defaultValues: { email: "" }
});

const LoginForm = () => (
  <form onsubmit={form.onSubmit((data) => console.log(data))}>
    <TextInput {...form.register("email")} placeholder="Email" />
    <Button type="submit">Submit</Button>
  </form>
);
```

## Customizing Components

Since components are in your project, you can modify them:

```tsx
// src/components/ui/alert.tsx
// Edit directly to customize styles, behavior, or add features
```

## Using className

Add custom Tailwind classes:

```tsx
<Alert
  severity="alert-warning"
  className="shadow-lg border-2"
>
  Custom styled alert
</Alert>
```

## Next Steps

- [Components List](./components-list.md) - Browse all available components
- [Handlers](./handlers.md) - Learn about UI control functions
