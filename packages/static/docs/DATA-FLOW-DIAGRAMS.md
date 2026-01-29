# Content Collections - Diagrama de Fluxo de Dados

## Visão Geral do Sistema

Este documento contém diagramas detalhados do fluxo de dados da Content Collections API.

---

## 1. Fluxo Principal (Build/Dev Time → Runtime)

```mermaid
flowchart TB
    subgraph FileSystem["📁 File System"]
        CONFIG["content/config.ts"]
        MD_FILES["*.md/*.mdx files"]
        JSON_FILES["*.json/*.yaml files"]
    end

    subgraph VitePlugin["🔌 Vite Plugin"]
        SCANNER["Collection Scanner"]
        VALIDATOR["Schema Validator"]
        BUILDER["Collection Builder"]
        VIRTUAL_GEN["Virtual Module Generator"]
        TYPES_GEN["Types Generator"]
    end

    subgraph VirtualModules["📦 Virtual Modules"]
        VM_CONFIG["virtual:content/config"]
        VM_BLOG["virtual:content/blog"]
        VM_TYPES["virtual:content/types"]
    end

    subgraph Runtime["⚡ Runtime API"]
        GET_COLL["getCollection()"]
        GET_ENTRY["getEntry()"]
        RENDER["render()"]
    end

    subgraph Components["🎨 User Components"]
        BLOG_PAGE["BlogPage.tsx"]
        POST_PAGE["PostPage.tsx"]
    end

    %% Flow connections
    CONFIG --> SCANNER
    MD_FILES --> SCANNER
    JSON_FILES --> SCANNER

    SCANNER --> VALIDATOR
    VALIDATOR --> BUILDER
    BUILDER --> VIRTUAL_GEN
    BUILDER --> TYPES_GEN

    VIRTUAL_GEN --> VM_CONFIG
    VIRTUAL_GEN --> VM_BLOG
    TYPES_GEN --> VM_TYPES

    VM_CONFIG --> GET_COLL
    VM_BLOG --> GET_COLL
    VM_BLOG --> GET_ENTRY

    GET_COLL --> BLOG_PAGE
    GET_ENTRY --> POST_PAGE
    RENDER --> POST_PAGE
```

---

## 2. Fluxo de Resolução de Virtual Modules

```mermaid
sequenceDiagram
    participant User as User Code
    participant Vite as Vite
    participant Plugin as Jay JS Plugin
    participant Scanner as Collection Scanner
    participant Cache as Cache

    User->>Vite: import { getCollection } from '@jay-js/static'
    Vite->>Plugin: resolveId('virtual:content/blog')
    Plugin->>Plugin: Check if valid collection
    Plugin-->>Vite: Return resolved ID

    Vite->>Plugin: load('\0virtual:content/blog')
    Plugin->>Cache: Check cache
    
    alt Cache Hit
        Cache-->>Plugin: Return cached entries
    else Cache Miss
        Plugin->>Scanner: Scan collection directory
        Scanner->>Scanner: Parse MD files
        Scanner->>Scanner: Validate with Zod
        Scanner-->>Plugin: Return entries
        Plugin->>Cache: Store in cache
    end

    Plugin-->>Vite: Return module code
    Vite-->>User: Resolved entries
```

---

## 3. Fluxo de Validação de Schema

```mermaid
flowchart LR
    subgraph Input["📄 Input"]
        RAW["Raw Frontmatter"]
    end

    subgraph Validation["✅ Validation"]
        ZOD["Zod Schema"]
        PARSE["schema.safeParse()"]
    end

    subgraph Output["📤 Output"]
        SUCCESS["Validated Data"]
        ERROR["Validation Error"]
    end

    RAW --> PARSE
    ZOD --> PARSE
    
    PARSE -->|success: true| SUCCESS
    PARSE -->|success: false| ERROR

    style SUCCESS fill:#90EE90
    style ERROR fill:#FFB6C1
```

---

## 4. Fluxo de HMR (Hot Module Replacement)

```mermaid
sequenceDiagram
    participant FS as File System
    participant Watcher as File Watcher
    participant Plugin as Vite Plugin
    participant Cache as Cache
    participant Client as Browser

    FS->>Watcher: File changed (post.md)
    Watcher->>Plugin: handleHotUpdate()
    
    Plugin->>Plugin: Detect collection
    Plugin->>Cache: Invalidate entry
    Plugin->>Plugin: Re-parse file
    Plugin->>Plugin: Re-validate schema
    
    alt Validation Success
        Plugin->>Cache: Update cache
        Plugin->>Client: HMR update
        Client->>Client: Re-render component
    else Validation Error
        Plugin->>Client: Show error overlay
    end
```

---

## 5. Estrutura de Dados de uma Entry

```
ContentCollectionEntry<BlogSchema>
├── id: string
│   └── "2024/my-first-post"
├── slug: string
│   └── "2024-my-first-post"
├── collection: string
│   └── "blog"
├── body: string
│   └── "# Hello World\n\nThis is my post..."
├── data: BlogSchema
│   ├── title: string
│   ├── pubDate: Date
│   ├── description?: string
│   ├── tags: string[]
│   └── draft: boolean
└── render(): Promise<RenderedContent>
    └── Returns:
        ├── html: string
        ├── headings: Heading[]
        └── remarkPluginFrontmatter?: object
```

---

## 6. Arquitetura de Diretórios

```
packages/static/src/
│
├── index.ts                          # Exporta API pública
│
├── content-collections/
│   ├── index.ts                      # API: defineCollection, z, etc.
│   │
│   ├── types/
│   │   ├── index.ts                  # Re-exports
│   │   ├── collection.ts             # CollectionConfig
│   │   ├── entry.ts                  # CollectionEntry
│   │   ├── schema.ts                 # Zod helpers
│   │   └── internal.ts               # Internal types
│   │
│   ├── runtime/                      # [Futuro - Tarefa 4]
│   │   ├── get-collection.ts
│   │   ├── get-entry.ts
│   │   └── render.ts
│   │
│   ├── schema/                       # [Futuro - Tarefa 2]
│   │   ├── define-collection.ts
│   │   └── validators.ts
│   │
│   └── loaders/
│       ├── base-loader.ts            # Interface ContentLoader
│       ├── markdown-loader.ts        # [Futuro]
│       └── json-loader.ts            # [Futuro]
│
└── vite-plugin/
    ├── index.ts
    ├── modules/
    │   └── jay-js-vite-static.ts     # Plugin principal
    │
    ├── virtual-modules/              # [Futuro - Tarefa 3]
    │   ├── resolver.ts
    │   ├── generator.ts
    │   └── types-generator.ts
    │
    ├── services/
    │   ├── build-collection.ts       # [Legado - será substituído]
    │   ├── collection-scanner.ts     # [Futuro]
    │   └── schema-validator.ts       # [Futuro]
    │
    └── utils/
        ├── hmr-manager.ts
        └── ...
```

---

## 7. Fluxo Completo: Usuário → HTML Renderizado

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER CODE                                       │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  import { getCollection } from '@jay-js/static';                            │
│  const posts = await getCollection('blog', ({ data }) => !data.draft);      │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    ▼                               ▼
        ┌───────────────────┐           ┌───────────────────┐
        │ virtual:content/  │           │  content/config   │
        │      blog         │◀──────────│    .ts            │
        └─────────┬─────────┘           └───────────────────┘
                  │                              │
                  ▼                              ▼
        ┌───────────────────┐           ┌───────────────────┐
        │ Collection        │           │ Zod Schema        │
        │ Scanner           │──────────▶│ Validation        │
        └─────────┬─────────┘           └───────────────────┘
                  │
                  ▼
        ┌───────────────────┐
        │ content/blog/     │
        │ ├── post-1.md     │
        │ ├── post-2.md     │
        │ └── post-3.md     │
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │ gray-matter       │────────▶ frontmatter + body
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │ schema.parse()    │────────▶ typed data
        └─────────┬─────────┘
                  │
                  ▼
        ┌───────────────────┐
        │ Filter function   │────────▶ draft !== true
        └─────────┬─────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          TYPED ENTRIES ARRAY                                 │
│  [                                                                          │
│    { id: 'post-1', slug: 'post-1', data: { title: '...', ... }, ... },     │
│    { id: 'post-2', slug: 'post-2', data: { title: '...', ... }, ... },     │
│  ]                                                                          │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           RENDER PHASE                                       │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  ▼                                   ▼
        ┌───────────────────┐               ┌───────────────────┐
        │ entry.data.title  │               │ entry.render()    │
        │ entry.data.date   │               │        │          │
        │ entry.slug        │               │        ▼          │
        └─────────┬─────────┘               │ ┌─────────────┐   │
                  │                         │ │   marked    │   │
                  │                         │ └──────┬──────┘   │
                  │                         │        ▼          │
                  │                         │ { html, headings }│
                  │                         └───────────────────┘
                  │                                   │
                  └─────────────────┬─────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           JSX COMPONENT                                      │
│                                                                              │
│  export function BlogList({ posts }) {                                      │
│    return (                                                                  │
│      <ul>                                                                    │
│        {posts.map(post => (                                                 │
│          <li key={post.id}>                                                 │
│            <a href={`/blog/${post.slug}`}>{post.data.title}</a>            │
│          </li>                                                               │
│        ))}                                                                   │
│      </ul>                                                                   │
│    );                                                                        │
│  }                                                                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Legenda

| Símbolo | Significado |
|---------|-------------|
| 📁 | File System |
| 🔌 | Vite Plugin |
| 📦 | Virtual Module |
| ⚡ | Runtime |
| 🎨 | User Component |
| ✅ | Validation |
| 📄 | Input |
| 📤 | Output |
