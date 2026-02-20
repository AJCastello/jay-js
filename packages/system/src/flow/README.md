# Flow Control Components

Declarative JSX components for conditional rendering and list iteration in Jay JS.

## Installation

These components are part of `@jay-js/system`:

```bash
npm install @jay-js/system
```

## Components

### `<Show>`

Conditional rendering based on a truthy condition.

```tsx
import { Show } from '@jay-js/system';

// Basic usage
<Show when={() => isLoggedIn.value} fallback={<LoginForm />}>
  <Dashboard />
</Show>

// With render function to access the value
<Show when={() => user.value}>
  {(user) => <div>Welcome, {user.name}!</div>}
</Show>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `when` | `T \| (() => T)` | Condition to evaluate. Renders children when truthy. |
| `fallback` | `JSXElement` | Content to render when condition is falsy. |
| `children` | `JSXElement \| ((value: T) => JSXElement)` | Content or render function. |

---

### `<Each>`

Declarative list iteration with efficient keyed updates.

```tsx
import { Each } from '@jay-js/system';

// Basic usage
<Each data={() => users.value} key="id">
  {(user) => <UserCard user={user} />}
</Each>

// With index and fallback
<Each
  data={() => items.value}
  key="id"
  fallback={<EmptyState message="No items found" />}
>
  {(item, index) => (
    <li class="item">
      <span class="number">{index + 1}</span>
      <span class="name">{item.name}</span>
    </li>
  )}
</Each>

// With function key selector
<Each
  data={() => products.value}
  key={(product) => `${product.category}-${product.sku}`}
>
  {(product) => <ProductCard product={product} />}
</Each>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `data` | `T[] \| (() => T[])` | Array or reactive accessor returning array. |
| `key` | `keyof T \| ((item: T, index: number) => Key)` | Property name or function for item keys. |
| `fallback` | `JSXElement` | Content when array is empty or null. |
| `children` | `(item: T, index: number) => JSXElement` | Render function for each item. |

---

## Complete Example

```tsx
import { Show, Each, query, state } from '@jay-js/system';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

const usersQuery = query<User[]>('users', async () => {
  const res = await fetch('/api/users');
  return res.json();
});

const filterRole = state<'all' | 'admin' | 'user'>('all');

const UsersList = () => (
  <div class="users-page">
    <h1>User Management</h1>

    {/* Filter controls */}
    <select onchange={(e) => filterRole.value = e.target.value}>
      <option value="all">All Users</option>
      <option value="admin">Admins</option>
      <option value="user">Regular Users</option>
    </select>

    {/* Query state handling */}
    <Show when={() => usersQuery.isLoading}>
      <div class="skeleton-list">
        <div class="skeleton-item" />
        <div class="skeleton-item" />
        <div class="skeleton-item" />
      </div>
    </Show>

    <Show when={() => usersQuery.isError}>
      <div class="error-state">
        <p>Failed to load users: {() => usersQuery.error?.message}</p>
        <button onclick={() => usersQuery.refetch()}>
          Try Again
        </button>
      </div>
    </Show>

    <Show when={() => usersQuery.isSuccess}>
      <div class="users-content">
        <Show when={() => usersQuery.isFetching}>
          <span class="refresh-indicator">Refreshing...</span>
        </Show>

        <Each
          data={() => {
            const users = usersQuery.data ?? [];
            const role = filterRole.value;
            return role === 'all'
              ? users
              : users.filter(u => u.role === role);
          }}
          key="id"
          fallback={<p class="empty">No users match the filter</p>}
        >
          {(user) => (
            <div class="user-card">
              <div class="user-info">
                <strong>{user.name}</strong>
                <span class="email">{user.email}</span>
              </div>
              <Show when={() => user.role === 'admin'}>
                <span class="badge admin">Admin</span>
              </Show>
            </div>
          )}
        </Each>
      </div>
    </Show>
  </div>
);
```

---

## Comparison with Functional API

Both styles work - choose based on preference:

### Functional Style
```tsx
const List = () => (
  <div>
    {() => query.isLoading && <Spinner />}
    {() => query.isError && <Error />}
    {() => query.isSuccess && (
      <ul>
        {each(() => query.data, 'id', (item) => (
          <li>{item.name}</li>
        ))}
      </ul>
    )}
  </div>
);
```

### Declarative Style
```tsx
const List = () => (
  <div>
    <Show when={() => query.isLoading}>
      <Spinner />
    </Show>
    <Show when={() => query.isError}>
      <Error />
    </Show>
    <Show when={() => query.isSuccess}>
      <ul>
        <Each data={() => query.data} key="id">
          {(item) => <li>{item.name}</li>}
        </Each>
      </ul>
    </Show>
  </div>
);
```

---

## TypeScript

Full type inference is supported:

```tsx
interface Product {
  id: string;
  name: string;
  price: number;
}

// Type is inferred as Product
<Each data={() => products.value} key="id">
  {(product) => (
    // product is typed as Product
    <div>{product.name}: ${product.price}</div>
  )}
</Each>

// Show passes the non-null value to render function
<Show when={() => selectedProduct.value}>
  {(product) => (
    // product is typed as Product (non-nullable)
    <ProductDetails product={product} />
  )}
</Show>
```
