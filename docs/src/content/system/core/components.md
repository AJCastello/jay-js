---
articleId: 2
title: Components
slug: core-components
category: Core
categoryId: 2
description: Aprenda a criar componentes reutilizáveis com @jay-js/system.
---

# Components

Learn how to create reusable components with @jay-js/system.

## Component Basics

Components are functions that return JSX elements:

```tsx
const Welcome = () => <h1>Welcome to Jay JS</h1>;
```

## Props

Components can accept props for customization:

```tsx
interface GreetingProps {
  name: string;
  age?: number;
}

const Greeting = ({ name, age }: GreetingProps) => (
  <div>
    <p>Hello, {name}!</p>
    {age && <p>You are {age} years old</p>}
  </div>
);

// Usage
<Greeting name="John" age={30} />
```

## Children

Components can accept and render children:

```tsx
interface CardProps {
  title: string;
  children: any;
}

const Card = ({ title, children }: CardProps) => (
  <div class="card">
    <h2>{title}</h2>
    <div class="card-body">
      {children}
    </div>
  </div>
);

// Usage
<Card title="My Card">
  <p>Card content goes here</p>
</Card>
```

## Composition

Build complex UIs by composing smaller components:

```tsx
const Button = ({ children, onclick }) => (
  <button onclick={onclick}>{children}</button>
);

const Form = () => (
  <form>
    <input type="text" placeholder="Name" />
    <Button onclick={() => console.log("Submit")}>
      Submit
    </Button>
  </form>
);
```

## Best Practices

1. **Single Responsibility**: Each component should do one thing well
2. **Props Interface**: Define TypeScript interfaces for all props
3. **Composition over Inheritance**: Build complex components from simple ones
4. **Naming**: Use descriptive, PascalCase names

## See Also

- [JSX Runtime](./jsx-runtime.md)
- [Lifecycle](./lifecycle.md)
