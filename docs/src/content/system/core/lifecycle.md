---
articleId: 3
title: Lifecycle Hooks
slug: core-lifecycle
category: Core
categoryId: 2
description: Gerencie o ciclo de vida dos componentes com onmount e onunmount.
---

# Lifecycle Hooks

Manage component lifecycle with `onmount` and `onunmount` hooks.

## onmount

The `onmount` hook executes when an element is added to the DOM:

```tsx
const Timer = () => (
  <div onmount={(el) => {
    console.log("Element mounted:", el);
  }}>
    Timer component
  </div>
);
```

## onunmount

The `onunmount` hook executes when an element is removed from the DOM:

```tsx
const Tracker = () => {
  let tracking = false;

  return (
    <div
      onmount={() => {
        tracking = true;
        console.log("Started tracking");
      }}
      onunmount={() => {
        tracking = false;
        console.log("Stopped tracking");
      }}
    >
      Tracking component
    </div>
  );
};
```

## Cleanup from onmount

`onmount` can return a cleanup function that executes on unmount:

```tsx
const Timer = () => {
  let interval: number;

  return (
    <div
      onmount={(el) => {
        interval = setInterval(() => console.log("tick"), 1000);

        // Return cleanup function
        return () => clearInterval(interval);
      }}
    >
      Timer running...
    </div>
  );
};
```

## Element References

Use the element parameter in `onmount` to access the DOM element:

```tsx
const AutoFocus = () => (
  <input
    type="text"
    onmount={(el: HTMLInputElement) => el.focus()}
  />
);
```

## Common Use Cases

### Event Listeners

```tsx
const ClickTracker = () => (
  <div
    onmount={(el) => {
      const handler = () => console.log("Clicked");
      el.addEventListener("click", handler);
      return () => el.removeEventListener("click", handler);
    }}
  >
    Click me
  </div>
);
```

### Timers and Intervals

```tsx
const Countdown = () => {
  let count = 10;

  return (
    <div
      onmount={() => {
        const timer = setInterval(() => {
          count--;
          if (count === 0) clearInterval(timer);
        }, 1000);
        return () => clearInterval(timer);
      }}
    >
      Countdown: {count}
    </div>
  );
};
```

### External Library Integration

```tsx
const Chart = () => (
  <canvas
    onmount={(el: HTMLCanvasElement) => {
      const chart = new ChartLibrary(el, { /* config */ });
      return () => chart.destroy();
    }}
  />
);
```

## Best Practices

1. **Always cleanup**: Use cleanup functions or `onunmount` to prevent memory leaks
2. **Return cleanup from onmount**: Preferred over separate `onunmount` when possible
3. **Type your element**: Use TypeScript to type the element parameter
4. **Avoid heavy operations**: Keep mount logic lightweight

## See Also

- [JSX Runtime](./jsx-runtime.md)
- [createRef](../utilities/dom-utils.md) - For persistent element references
