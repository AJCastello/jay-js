# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **Content Collections API**: New type-safe content management system inspired by Astro
  - `defineCollection()` - Define collections with Zod schema validation
  - `getCollection()` - Query all entries with filtering, sorting, and grouping
  - `getEntry()` - Get a single entry by slug
  - `z` - Re-export of Zod for schema definitions
- **Virtual Modules**: `virtual:collections/*` for importing collections
- **Vite Plugin**: `contentConfigPlugin()` for auto-loading `content.config.ts`
- **Type Generation**: Automatic TypeScript types in `.jay-js/collections.d.ts`
- **HMR Support**: Hot module replacement for content files
- **Schema Validation**: Three validation modes (strict, lenient, silent)
- **Loaders**: Markdown, JSON, and YAML content loaders
- **Schema Helpers**: `createBlogSchema()`, `createDocsSchema()`, `createAuthorSchema()`

### Changed

- Templates now use Content Collections API by default
- `useCollection()` and `useContent()` utilities updated to use virtual modules
- `clean.sh` no longer removes `.collection.js` files (no longer generated)

### Deprecated

- **`buildCollection()`**: Use `defineCollection()` with Content Collections API instead
  - Shows deprecation warning in console
  - Will be removed in next major version
- **`writeCollection()`**: No longer needed with virtual modules
- **`useCollectionLegacy()`**: Old template utility, use `useCollection({ collection })` instead
- **`useContentLegacy()`**: Old template utility, use `useContent({ collection })` instead

### Breaking Changes

> ⚠️ **Migration Required**: The new Content Collections API changes how content is managed.
> See the [Migration Guide](./docs/MIGRATION-GUIDE.md) for detailed instructions.

#### 1. Configuration File Required

The new API requires a `content.config.ts` (or `.js`) file at the project root:

```typescript
// content.config.ts
import { defineCollection, z } from '@AJCastello/jay-js-static';

const blog = defineCollection({
  directory: './src/content/blog',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
  })
});

export default { collections: { blog } };
```

#### 2. Vite Plugin Changed

```typescript
// Before
import { jayJsViteStatic } from '@AJCastello/jay-js-static';
export default defineConfig({
  plugins: [jayJsViteStatic()]
});

// After
import { contentConfigPlugin } from '@AJCastello/jay-js-static';
export default defineConfig({
  plugins: [contentConfigPlugin()]
});
```

#### 3. Import Pattern Changed

```typescript
// Before
import blogCollection from './content/blog.collection.js';

// After
import { getCollection, getEntry } from 'virtual:collections/blog';
const posts = getCollection();
const post = getEntry('hello-world');
```

#### 4. No More `.collection.js` Files

The new system uses virtual modules instead of generating physical files.
Remove any `.collection.js` files from your project and update `.gitignore`.

#### 5. Frontmatter Validation

Frontmatter is now validated against Zod schemas. Invalid content will:
- **strict mode**: Throw an error (default in production)
- **lenient mode**: Log a warning and continue (default in development)
- **silent mode**: Continue silently

### Migration Checklist

- [ ] Create `content.config.ts` with collection definitions
- [ ] Update `vite.config.ts` to use `contentConfigPlugin()`
- [ ] Replace direct imports with virtual module imports
- [ ] Add `.jay-js/` to `.gitignore`
- [ ] Update `tsconfig.json` paths if using TypeScript
- [ ] Remove old `.collection.js` files
- [ ] Test all content pages

## [0.x.x] - Previous Versions

See git history for previous changes.
