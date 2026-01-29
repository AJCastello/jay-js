# Automatic TypeScript Type Generation

The Content Collections API automatically generates TypeScript declaration files, providing full autocomplete and type checking for your collections.

## Generated Files

When type generation is enabled, the following files are created in `.jay-js/`:

- **`types.d.ts`** - Module augmentation for the `@jay-js/static` package, extending the `Collections` interface with your defined collections
- **`collections.d.ts`** - Type declarations for virtual modules (`virtual:collections/*`)

## Configuration

Type generation is enabled by default in the `contentConfigPlugin`:

```ts
// vite.config.ts
import { contentConfigPlugin } from "@jay-js/static/vite-plugin";

export default defineConfig({
  plugins: [
    contentConfigPlugin({
      // Type generation options (all optional)
      generateTypes: true,          // Default: true
      typesOutput: ".jay-js",       // Default: ".jay-js"
    }),
  ],
});
```

## TypeScript Setup

To use the generated types, add the output directory to your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "types": ["./.jay-js/types"]
  }
}
```

Or include it in your project:

```json
{
  "include": [
    "src/**/*",
    ".jay-js/**/*"
  ]
}
```

## How It Works

### 1. Schema Inference

The type generator converts your Zod schemas to TypeScript types:

```ts
// content.config.ts
import { defineCollection } from "@jay-js/static";
import { z } from "zod";

export const collections = {
  blog: defineCollection({
    directory: "content/blog",
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
      tags: z.array(z.string()).optional(),
      draft: z.boolean().default(false),
    }),
  }),
};
```

This generates:

```ts
// .jay-js/types.d.ts
declare module "@jay-js/static" {
  interface Collections {
    blog: {
      title: string;
      date: Date;
      tags?: string[];
      draft: boolean;
    };
  }
}
```

### 2. Autocomplete Support

With type generation enabled, you get full autocomplete:

```ts
import { getCollection, getEntry } from "@jay-js/static";

// ✅ Autocomplete shows available collections
const posts = await getCollection("blog");
//                                 ^^^^ "blog" | "docs" | ...

// ✅ Entry types are inferred
posts.forEach(post => {
  console.log(post.data.title);   // string
  console.log(post.data.date);    // Date
  console.log(post.data.tags);    // string[] | undefined
});

// ✅ Single entry lookup
const entry = await getEntry("blog", "my-post");
if (entry) {
  console.log(entry.data.title);
}
```

### 3. Virtual Module Types

Virtual imports are also fully typed:

```ts
import { entries } from "virtual:collections/blog";
//       ^^^^^^^ CollectionEntry<{ title: string; date: Date; ... }>[]

entries.forEach(entry => {
  console.log(entry.data.title);  // Fully typed!
});
```

## HMR Support

Types are automatically regenerated when:

- `content.config.ts` changes
- A new collection is added
- Schema definitions are modified

The dev server triggers a full reload to apply the new types.

## Supported Zod Types

The type generator supports most common Zod types:

| Zod Type | TypeScript Output |
|----------|-------------------|
| `z.string()` | `string` |
| `z.number()` | `number` |
| `z.boolean()` | `boolean` |
| `z.date()` | `Date` |
| `z.array(z.string())` | `string[]` |
| `z.object({...})` | `{ ... }` |
| `z.optional(z.string())` | `string?` |
| `z.nullable(z.string())` | `string \| null` |
| `z.union([...])` | `A \| B` |
| `z.literal("foo")` | `"foo"` |
| `z.enum(["a", "b"])` | `"a" \| "b"` |
| `z.record(z.string())` | `Record<string, string>` |
| `z.tuple([...])` | `[A, B, C]` |
| `z.default(...)` | unwrapped type |

### Complex Types

Nested objects and arrays work as expected:

```ts
schema: z.object({
  author: z.object({
    name: z.string(),
    email: z.string().email().optional(),
  }),
  metadata: z.record(z.unknown()),
  coordinates: z.tuple([z.number(), z.number()]),
})
```

Generates:

```ts
{
  author: {
    name: string;
    email?: string;
  };
  metadata: Record<string, unknown>;
  coordinates: [number, number];
}
```

## Troubleshooting

### Types not updating

1. Restart the dev server
2. Delete `.jay-js/` folder and restart
3. Check that `generateTypes: true` in plugin options

### "Cannot find module" errors

Make sure `.jay-js/types` is in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "types": ["./.jay-js/types"]
  }
}
```

### Unsupported schema types

Some advanced Zod types may serialize as `unknown`:

- `z.custom()`
- `z.transform()`
- `z.lazy()` (recursive types)
- `z.branded()`

For these, consider using type assertions or manual type declarations.

## API Reference

### `generateTypesContent(collections, options)`

Generates the content for the `types.d.ts` file.

### `generateVirtualModulesContent(collections, options)`

Generates the content for the `collections.d.ts` file.

### `writeGeneratedTypes(collections, options)`

Writes both type files to disk.

### `zodToTs(schema, options)`

Converts a Zod schema to a TypeScript type string.

```ts
import { zodToTs } from "@jay-js/static/vite-plugin";

const typeString = zodToTs(z.object({
  name: z.string(),
  age: z.number().optional(),
}), { format: true });

// Output:
// {
//   name: string;
//   age?: number;
// }
```
