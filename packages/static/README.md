# @jay-js/static

> Content Collections API for type-safe static content management in Jay-JS

A powerful, type-safe content management system for markdown, JSON, and YAML files. Inspired by Astro's Content Collections, this package provides:

- **Type-safe content queries** with full TypeScript inference
- **Zod schema validation** for frontmatter
- **Virtual modules** for zero-config imports
- **Hot Module Replacement (HMR)** for instant updates during development
- **Automatic TypeScript type generation**

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [API Reference](#api-reference)
  - [defineCollection](#definecollection)
  - [getCollection](#getcollection)
  - [getEntry](#getentry)
- [Schema with Zod](#schema-with-zod)
- [Vite Plugin](#vite-plugin)
- [Type Generation](#type-generation)
- [HMR Support](#hmr-support)
- [Migration Guide](#migration-guide)
- [Advanced Usage](#advanced-usage)

## Installation

```bash
npm install @jay-js/static zod
```

Or with your preferred package manager:

```bash
pnpm add @jay-js/static zod
bun add @jay-js/static zod
```

## Quick Start

### 1. Create a content configuration file

Create `content.config.ts` in your project root:

```typescript
import { defineCollection } from '@jay-js/static';
import { z } from 'zod';

// Define your blog collection
const blog = defineCollection({
  directory: 'src/content/blog',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Export all collections
export const collections = { blog };
```

### 2. Configure Vite

Update your `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import { contentConfigPlugin } from '@jay-js/static/vite-plugin';
import path from 'path';

export default defineConfig({
  plugins: [
    contentConfigPlugin({
      configPath: path.resolve(__dirname, './content.config.ts'),
      generateTypes: true,
    }),
  ],
});
```

### 3. Create content files

Create markdown files in `src/content/blog/`:

```markdown
---
title: "Hello World"
date: 2024-01-15
author: "John Doe"
tags: ["intro", "tutorial"]
---

# Hello World

This is my first blog post!
```

### 4. Query your content

```typescript
import { getCollection, getEntry } from '@jay-js/static';

// Get all blog posts
const posts = await getCollection('blog');

// Get published posts only
const published = await getCollection('blog', (entry) => !entry.data.draft);

// Get a single post by slug
const post = await getEntry('blog', 'hello-world');
```

## Configuration

### Collection Config

```typescript
interface CollectionConfig<T> {
  /** Path to content directory (relative to project root) */
  directory: string;

  /** Zod schema for frontmatter validation */
  schema: z.ZodType<T>;

  /** Collection type: 'content' (markdown) or 'data' (JSON/YAML) */
  type?: 'content' | 'data';

  /** Validation mode */
  strict?: boolean | 'strict' | 'lenient' | 'silent';
}
```

### Validation Modes

| Mode | Behavior |
|------|----------|
| `strict` | Throws error on validation failure (stops build) |
| `lenient` | Logs warning and continues (default) |
| `silent` | No logging, continues silently |

## API Reference

### defineCollection

Creates a type-safe collection configuration.

```typescript
import { defineCollection } from '@jay-js/static';
import { z } from 'zod';

const blog = defineCollection({
  directory: 'src/content/blog',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
  }),
});
```

**Parameters:**
- `config.directory` - Path to content files
- `config.schema` - Zod schema for frontmatter validation
- `config.type` - Collection type (`'content'` | `'data'`)
- `config.strict` - Validation mode

**Returns:** `ProcessedCollectionConfig<T>`

---

### getCollection

Retrieves all entries from a collection with optional filtering and sorting.

```typescript
import { getCollection } from '@jay-js/static';

// Get all entries
const posts = await getCollection('blog');

// With filter function
const published = await getCollection('blog', (entry) => !entry.data.draft);

// With advanced options
const sorted = await getCollection('blog', {
  filter: (entry) => entry.data.category === 'tech',
  sortBy: ['-date', 'title'], // '-' prefix for descending
  limit: 10,
  offset: 0,
});
```

**Overloads:**

```typescript
// Simple: all entries
function getCollection<K>(name: K): Promise<CollectionEntry<T>[]>;

// With filter function
function getCollection<K>(
  name: K,
  filter: (entry: CollectionEntry<T>) => boolean
): Promise<CollectionEntry<T>[]>;

// With options object
function getCollection<K>(
  name: K,
  options: GetCollectionOptions<T>
): Promise<CollectionEntry<T>[]>;
```

**Options:**

```typescript
interface GetCollectionOptions<T> {
  filter?: (entry: CollectionEntry<T>) => boolean;
  sortBy?: (keyof T | `-${keyof T & string}`)[];
  limit?: number;
  offset?: number;
}
```

---

### getEntry

Retrieves a single entry by slug or reference.

```typescript
import { getEntry } from '@jay-js/static';

// By collection name and slug
const post = await getEntry('blog', 'hello-world');

// By reference object
const post = await getEntry({ collection: 'blog', slug: 'hello-world' });

// Check if exists
if (post) {
  console.log(post.data.title);
}
```

**Returns:** `Promise<CollectionEntry<T> | undefined>`

---

### CollectionEntry Type

```typescript
interface CollectionEntry<T> {
  /** Unique identifier (slug) */
  id: string;

  /** Alternative slug (if different from id) */
  slug: string;

  /** Collection name */
  collection: string;

  /** Validated frontmatter data */
  data: T;

  /** Raw markdown content (without frontmatter) */
  body: string;

  /** Rendered HTML content */
  content?: string;

  /** Extracted headings */
  headings?: Heading[];
}
```

## Schema with Zod

### Common Schema Patterns

```typescript
import { z } from 'zod';

// Blog post schema
const blogSchema = z.object({
  title: z.string().min(1),
  date: z.coerce.date(),
  author: z.string().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  category: z.enum(['tech', 'life', 'other']),
  order: z.number().int().positive().optional(),
});

// Documentation schema
const docsSchema = z.object({
  title: z.string(),
  slug: z.string().optional(),
  category: z.string(),
  categoryId: z.number().default(0),
  articleId: z.number().default(0),
  description: z.string().optional(),
});

// Author data schema
const authorSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  avatar: z.string().url().optional(),
  social: z.object({
    twitter: z.string().optional(),
    github: z.string().optional(),
  }).optional(),
});
```

### Validation Tips

```typescript
// Coerce string dates to Date objects
date: z.coerce.date(),

// With default value
draft: z.boolean().default(false),

// Optional with transform
slug: z.string().optional().transform(s => s?.toLowerCase()),

// Enum values
status: z.enum(['draft', 'published', 'archived']),

// Array with minimum length
tags: z.array(z.string()).min(1),

// Number constraints
order: z.number().int().positive().max(100),
```

## Vite Plugin

### contentConfigPlugin

The main plugin for Content Collections.

```typescript
import { contentConfigPlugin } from '@jay-js/static/vite-plugin';

export default defineConfig({
  plugins: [
    contentConfigPlugin({
      // Path to content.config.ts (optional - auto-detected)
      configPath: './content.config.ts',

      // Generate TypeScript types (default: true)
      generateTypes: true,

      // Output directory for types (default: '.jay-js')
      typesOutput: '.jay-js',

      // Strict mode for all collections (default: false)
      strict: false,

      // Log verbose output (default: false)
      verbose: false,
    }),
  ],
});
```

### Plugin Features

- **Auto-detection**: Finds `content.config.ts` automatically
- **Type generation**: Creates `.jay-js/types.d.ts` for TypeScript
- **HMR support**: Hot reloads when content changes
- **Error formatting**: Colorized terminal output for validation errors

## Type Generation

The plugin automatically generates TypeScript types for your collections.

### Generated Files

```
.jay-js/
├── types.d.ts       # Collections interface augmentation
└── collections.d.ts # Virtual module declarations
```

### Using Generated Types

Add to your `tsconfig.json`:

```json
{
  "include": [
    "src",
    ".jay-js/*.d.ts"
  ]
}
```

### Type Inference

```typescript
import { getCollection, getEntry } from '@jay-js/static';

// Types are inferred from your schema!
const posts = await getCollection('blog');
//    ^? CollectionEntry<{ title: string; date: Date; ... }>[]

const post = await getEntry('blog', 'hello-world');
//    ^? CollectionEntry<{ title: string; date: Date; ... }> | undefined
```

## HMR Support

Content changes are automatically reflected during development:

1. **Content file changes**: Updates the affected entry
2. **Config file changes**: Reloads all collections
3. **Schema changes**: Revalidates all entries

```typescript
// Listen for HMR updates (optional)
if (import.meta.hot) {
  import.meta.hot.on('jay-js:content-update', (data) => {
    console.log(`Collection ${data.collection} was updated`);
  });
}
```

## Migration Guide

### From useCollection (v0.x) to Content Collections (v1.x)

#### Before (v0.x)

```typescript
// Component file
import { useCollection } from './utils';

Blog.collection = useCollection<Post>({
  dir: 'blog',
  metadata: ['title', 'date', 'slug'],
});

const posts = await Blog.collection.get();
```

#### After (v1.x)

```typescript
// content.config.ts
import { defineCollection } from '@jay-js/static';
import { z } from 'zod';

export const collections = {
  blog: defineCollection({
    directory: 'src/content/blog',
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
    }),
  }),
};

// Component file
import { getCollection } from '@jay-js/static';

const posts = await getCollection('blog');
```

### Migration Steps

1. **Create `content.config.ts`** with collection definitions
2. **Update Vite config** to use `contentConfigPlugin`
3. **Replace `useCollection`** calls with `getCollection/getEntry`
4. **Remove `.collection.js` files** (no longer generated)
5. **Update imports** to use `@jay-js/static`

See [BREAKING-CHANGES.md](./docs/BREAKING-CHANGES.md) for complete migration guide.

## Advanced Usage

### Custom Content Processing

```typescript
// Get collection with custom sorting
const featured = await getCollection('blog', {
  filter: (e) => e.data.featured,
  sortBy: ['-date', 'title'],
  limit: 5,
});

// Group by category
const grouped = await getCollectionGrouped('blog', {
  groupBy: 'category',
});
```

### Entry References

```typescript
// Get related posts by reference
const post = await getEntry('blog', 'my-post');
const related = await getEntries(post.data.relatedPosts);
```

### Multiple Collections

```typescript
// content.config.ts
export const collections = {
  blog: defineCollection({ ... }),
  docs: defineCollection({ ... }),
  authors: defineCollection({ type: 'data', ... }),
  projects: defineCollection({ type: 'data', ... }),
};
```

### Strict Validation

```typescript
// Per-collection
const blog = defineCollection({
  directory: 'src/content/blog',
  schema: blogSchema,
  strict: true, // Fail build on validation errors
});

// Globally via plugin
contentConfigPlugin({
  strict: true,
});
```

## TypeScript Support

Full TypeScript support with:

- Inferred types from Zod schemas
- Type-safe collection names
- Auto-generated type declarations
- IDE autocompletion

```typescript
// Types are fully inferred!
const posts = await getCollection('blog');
posts[0].data.title; // string
posts[0].data.date;  // Date
posts[0].data.tags;  // string[]
```

## License

MIT © Jay-JS Team

## Related

- [Zod Documentation](https://zod.dev)
- [Vite Plugin API](https://vitejs.dev/guide/api-plugin.html)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)