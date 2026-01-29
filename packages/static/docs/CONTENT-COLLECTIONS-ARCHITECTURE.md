# Content Collections API - Arquitetura

## 1. Visão Geral

Este documento descreve a arquitetura da nova **Content Collections API** para o pacote `@jay-js/static`. A API é inspirada no Astro Content Collections, fornecendo uma forma type-safe de trabalhar com conteúdo Markdown/MDX em aplicações Jay JS.

## 2. Análise da Arquitetura Atual

### 2.1 Estrutura de Arquivos Existente

```
packages/static/src/
├── index.ts                          # Re-exporta tudo de vite-plugin
└── vite-plugin/
    ├── index.ts                      # Exporta módulos e tipos
    ├── modules/
    │   └── jay-js-vite-static.ts     # Plugin Vite principal
    ├── options/
    │   └── jay-js-vite-define-options.ts  # Configurações globais
    ├── services/
    │   ├── build-collection.ts       # Constrói coleções a partir de arquivos
    │   ├── get-parsed-file-content.ts # Parsing de diferentes tipos de arquivo
    │   └── write-collection.ts       # Escreve arquivos de coleção
    ├── types/
    │   └── index.ts                  # Interfaces TypeScript
    └── utils/
        ├── extract-metadata.ts       # Extrai frontmatter de MD
        ├── extract-module-parameter.ts
        ├── extract-use-collection-data.ts  # Extrai dados de useCollection()
        ├── hmr-logger.ts             # Logger para HMR
        ├── hmr-manager.ts            # Gerenciador de Hot Module Replacement
        ├── parse-markdown.ts         # Parser de Markdown (gray-matter + marked)
        └── reduce-metadata.ts        # Filtra metadados
```

### 2.2 Funcionamento Atual

#### `build-collection.ts`
- Recebe parâmetros: `contentPath`, `dir`, `format`, `metadata`, `suffix`
- Lê recursivamente arquivos de um diretório
- Parseia conteúdo (MD, JSON, JS)
- Reduz metadados conforme configuração
- Escreve arquivo `.collection.js` ou `.collection.json`

#### `jay-js-vite-static.ts` - Hooks do Vite Utilizados
1. **`configureServer`**: Configura HMR manager
2. **`transform`**: 
   - Transforma `.md/.mdx` em módulos ES exportando JSON
   - Detecta `useCollection()` em arquivos TS/JS e dispara build
3. **`handleHotUpdate`**: 
   - Reconstrói coleções quando arquivos MD são alterados
   - Propaga mudanças para módulos dependentes
4. **`buildStart`**: Limpa cache do HMR

### 2.3 Problemas da Arquitetura Atual

1. **Sem Type-Safety**: Metadados não são validados/tipados
2. **API Imperativa**: `useCollection()` é detectado via regex em tempo de transform
3. **Sem Virtual Modules**: Gera arquivos físicos no disco
4. **Sem Schema Validation**: Frontmatter não é validado
5. **Acoplamento**: Detecção de `useCollection` via regex frágil
6. **Sem Slug/ID automático**: Não gera identificadores únicos

---

## 3. Nova Arquitetura - Content Collections API

### 3.1 Estrutura de Diretórios Proposta

```
packages/static/src/
├── index.ts                          # Exports públicos
├── content-collections/
│   ├── index.ts                      # API pública (defineCollection, z)
│   ├── types/
│   │   ├── index.ts                  # Tipos públicos
│   │   ├── collection.ts             # CollectionEntry, CollectionConfig
│   │   ├── schema.ts                 # Schema types (Zod integration)
│   │   └── internal.ts               # Tipos internos
│   ├── runtime/
│   │   ├── get-collection.ts         # getCollection() runtime
│   │   ├── get-entry.ts              # getEntry() runtime
│   │   └── render.ts                 # Render content
│   ├── schema/
│   │   ├── define-collection.ts      # defineCollection()
│   │   └── validators.ts             # Validadores Zod helpers
│   └── loaders/
│       ├── markdown-loader.ts        # Loader para MD/MDX
│       ├── json-loader.ts            # Loader para JSON
│       └── base-loader.ts            # Loader base/interface
└── vite-plugin/
    ├── index.ts
    ├── modules/
    │   └── jay-js-vite-static.ts     # Plugin atualizado
    ├── virtual-modules/
    │   ├── virtual-module-resolver.ts     # Resolve virtual:content/*
    │   ├── collection-module-generator.ts # Gera código do módulo
    │   └── types-generator.ts             # Gera .d.ts para collections
    ├── services/
    │   ├── collection-scanner.ts     # Escaneia diretórios de coleção
    │   ├── collection-builder.ts     # Nova versão do build-collection
    │   └── schema-validator.ts       # Valida entries contra schema
    └── utils/
        └── ... (existentes + novos)
```

### 3.2 Virtual Modules

A nova arquitetura utiliza **virtual modules** do Vite para fornecer collections type-safe sem gerar arquivos físicos.

#### Módulos Virtuais

| Virtual Module | Descrição |
|----------------|-----------|
| `virtual:content/config` | Configuração das collections |
| `virtual:content/<collection>` | Entries de uma collection específica |
| `virtual:content/types` | Tipos gerados automaticamente |

### 3.3 Diagrama de Fluxo de Dados

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           BUILD/DEV TIME                                 │
└─────────────────────────────────────────────────────────────────────────┘

    ┌────────────────┐
    │ content/       │
    │ ├── blog/      │     ┌─────────────────────┐
    │ │   ├── a.md   │────▶│ Collection Scanner  │
    │ │   └── b.md   │     └──────────┬──────────┘
    │ └── config.ts  │                │
    └────────────────┘                ▼
                            ┌─────────────────────┐
                            │  Schema Validator   │◀─── Zod Schemas
                            │  (Zod validation)   │
                            └──────────┬──────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │ Collection Builder  │
                            │ (parse + transform) │
                            └──────────┬──────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │ Virtual Module Gen  │
                            │ (generates code)    │
                            └──────────┬──────────┘
                                       │
┌──────────────────────────────────────┼──────────────────────────────────┐
│                           RUNTIME                                       │
└──────────────────────────────────────┼──────────────────────────────────┘
                                       │
            ┌──────────────────────────┼──────────────────────────┐
            │                          │                          │
            ▼                          ▼                          ▼
┌─────────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐
│   getCollection()   │   │     getEntry()      │   │      render()       │
│                     │   │                     │   │                     │
│ Returns all entries │   │ Returns single entry│   │ Renders MD to HTML  │
│ with type safety    │   │ by slug/id          │   │                     │
└─────────────────────┘   └─────────────────────┘   └─────────────────────┘
            │                          │                          │
            └──────────────────────────┼──────────────────────────┘
                                       │
                                       ▼
                            ┌─────────────────────┐
                            │   React/JSX         │
                            │   Components        │
                            └─────────────────────┘
```

---

## 4. API Pública

### 4.1 `defineCollection(config)`

Define uma coleção com schema Zod para validação.

```typescript
// src/content/config.ts
import { defineCollection, z } from '@jay-js/static';

const blog = defineCollection({
  type: 'content', // 'content' para MD/MDX, 'data' para JSON
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
```

### 4.2 `getCollection(name, filter?)`

Retorna todas as entries de uma coleção, opcionalmente filtradas.

```typescript
import { getCollection } from '@jay-js/static';

// Todas as entries
const allPosts = await getCollection('blog');

// Com filtro
const publishedPosts = await getCollection('blog', ({ data }) => {
  return data.draft !== true;
});
```

### 4.3 `getEntry(collection, slug)`

Retorna uma entry específica pelo slug.

```typescript
import { getEntry } from '@jay-js/static';

const post = await getEntry('blog', 'my-first-post');
if (post) {
  console.log(post.data.title);
  const content = await post.render();
}
```

### 4.4 Entry Structure

```typescript
interface CollectionEntry<T> {
  id: string;           // Unique identifier (filename without extension)
  slug: string;         // URL-friendly slug
  body: string;         // Raw content (for 'content' type)
  collection: string;   // Collection name
  data: T;              // Validated frontmatter data
  render(): Promise<{ Content: JSXElement; headings: Heading[] }>;
}
```

---

## 5. Interfaces TypeScript

### 5.1 Tipos Públicos

```typescript
// types/collection.ts

import type { z } from 'zod';

/**
 * Configuração de uma coleção
 */
export interface CollectionConfig<TSchema extends z.ZodType = z.ZodType> {
  /**
   * Tipo da coleção:
   * - 'content': Arquivos MD/MDX com frontmatter
   * - 'data': Arquivos JSON/YAML
   */
  type: 'content' | 'data';
  
  /**
   * Schema Zod para validação do frontmatter/data
   */
  schema: TSchema;
  
  /**
   * Loader customizado (opcional)
   */
  loader?: ContentLoader;
}

/**
 * Entry de uma coleção de conteúdo
 */
export interface ContentCollectionEntry<TData = Record<string, unknown>> {
  /** ID único baseado no caminho do arquivo */
  id: string;
  
  /** Slug URL-friendly derivado do filename */
  slug: string;
  
  /** Conteúdo raw do arquivo (sem frontmatter) */
  body: string;
  
  /** Nome da coleção */
  collection: string;
  
  /** Dados do frontmatter validados pelo schema */
  data: TData;
  
  /** Renderiza o conteúdo MD para JSX */
  render(): Promise<RenderedContent>;
}

/**
 * Entry de uma coleção de dados
 */
export interface DataCollectionEntry<TData = Record<string, unknown>> {
  /** ID único baseado no caminho do arquivo */
  id: string;
  
  /** Nome da coleção */
  collection: string;
  
  /** Dados validados pelo schema */
  data: TData;
}

/**
 * Resultado da renderização
 */
export interface RenderedContent {
  /** Conteúdo renderizado como HTML string */
  html: string;
  
  /** Lista de headings extraídos */
  headings: Heading[];
  
  /** Metadados de renderização */
  remarkPluginFrontmatter?: Record<string, unknown>;
}

/**
 * Heading extraído do conteúdo
 */
export interface Heading {
  depth: 1 | 2 | 3 | 4 | 5 | 6;
  slug: string;
  text: string;
}

/**
 * Função de filtro para getCollection
 */
export type CollectionFilterFn<TEntry> = (entry: TEntry) => boolean | Promise<boolean>;

/**
 * Mapa de coleções exportado do config
 */
export type CollectionsMap = Record<string, CollectionConfig>;
```

### 5.2 Tipos Internos

```typescript
// types/internal.ts

import type { z } from 'zod';

/**
 * Configuração do plugin Vite
 */
export interface JayJsStaticPluginOptions {
  /** Caminho para o diretório de conteúdo */
  contentPath?: string;
  
  /** Habilita geração de tipos */
  generateTypes?: boolean;
  
  /** Caminho para output dos tipos gerados */
  typesOutput?: string;
}

/**
 * Entry interna antes da validação
 */
export interface RawCollectionEntry {
  id: string;
  slug: string;
  filePath: string;
  body: string;
  rawData: Record<string, unknown>;
}

/**
 * Resultado do scan de uma coleção
 */
export interface CollectionScanResult {
  name: string;
  type: 'content' | 'data';
  entries: RawCollectionEntry[];
  errors: CollectionError[];
}

/**
 * Erro de validação de coleção
 */
export interface CollectionError {
  type: 'schema_validation' | 'parse_error' | 'file_not_found';
  entryId: string;
  message: string;
  details?: z.ZodError;
}

/**
 * Cache de coleções em memória
 */
export interface CollectionCache {
  entries: Map<string, Map<string, ContentCollectionEntry | DataCollectionEntry>>;
  lastModified: Map<string, number>;
}
```

### 5.3 Tipos para Schema

```typescript
// types/schema.ts

import type { z } from 'zod';

/**
 * Infere o tipo de data a partir do schema
 */
export type InferSchemaData<TSchema extends z.ZodType> = z.infer<TSchema>;

/**
 * Tipo helper para definir schema de coleção
 */
export type CollectionSchema = z.ZodObject<Record<string, z.ZodType>>;

/**
 * Reference para outra entry (relacionamentos)
 */
export interface EntryReference {
  collection: string;
  id: string;
}

/**
 * Schema helper para references
 */
export const reference = (collection: string) => 
  z.object({
    collection: z.literal(collection),
    id: z.string(),
  });
```

---

## 6. Breaking Changes

### 6.1 Mudanças na API

| Aspecto | Antes | Depois |
|---------|-------|--------|
| Definição de Collection | `useCollection({ dir: 'blog' })` detectado via regex | `defineCollection({ schema })` explícito |
| Acesso a entries | Import de `.collection.js` gerado | `getCollection('blog')` e `getEntry()` |
| Validação | Nenhuma | Zod schema obrigatório |
| Tipagem | Manual/inexistente | Inferida automaticamente do schema |
| Arquivos gerados | `.collection.js` físico | Virtual modules |
| Configuração | Inline no código | Arquivo `content/config.ts` |

### 6.2 Migração Necessária

#### Antes (v0.x)
```typescript
// src/pages/blog.tsx
import posts from '../content/blog.collection.js';

Blog.collection = useCollection<Post>({
  dir: 'blog',
  metadata: ['title', 'date', 'slug'],
});

export function Blog() {
  return posts.map(post => <Article {...post} />);
}
```

#### Depois (v1.x)
```typescript
// src/content/config.ts
import { defineCollection, z } from '@jay-js/static';

export const collections = {
  blog: defineCollection({
    type: 'content',
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
    }),
  }),
};

// src/pages/blog.tsx
import { getCollection } from '@jay-js/static';

export async function Blog() {
  const posts = await getCollection('blog');
  return posts.map(post => <Article {...post.data} slug={post.slug} />);
}
```

### 6.3 Lista de Breaking Changes

1. **BREAKING**: Remoção do pattern `useCollection()` via regex
2. **BREAKING**: Arquivo `content/config.ts` obrigatório
3. **BREAKING**: Schema Zod obrigatório para todas as coleções
4. **BREAKING**: Arquivos `.collection.js` não são mais gerados
5. **BREAKING**: Nova estrutura de entry (`data` ao invés de propriedades flat)
6. **BREAKING**: Métodos async (`getCollection`, `getEntry`)
7. **BREAKING**: Import de `z` deve vir de `@jay-js/static`

### 6.4 Funcionalidades Removidas

- `extract-use-collection-data.ts` - Não mais necessário
- `write-collection.ts` - Virtual modules substituem
- Geração de arquivos `.collection.js/json`

### 6.5 Guia de Migração

Um guia de migração detalhado será fornecido em `/docs/MIGRATION-GUIDE.md` incluindo:
- Codemods para migração automática
- Exemplos antes/depois
- Troubleshooting comum

---

## 7. Considerações de Implementação

### 7.1 Dependências

```json
{
  "dependencies": {
    "zod": "^3.22.0",
    "gray-matter": "^4.0.3",
    "marked": "^12.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  },
  "peerDependencies": {
    "vite": "^5.0.0"
  }
}
```

### 7.2 Performance

- **Lazy Loading**: Collections são carregadas sob demanda
- **Caching**: Entries são cacheadas em memória durante dev
- **Incremental Build**: Apenas entries modificadas são reprocessadas
- **Tree Shaking**: Virtual modules permitem eliminação de código morto

### 7.3 Developer Experience

- **Type Inference**: Tipos inferidos automaticamente do schema
- **Error Messages**: Erros de validação claros com path e valor esperado
- **HMR**: Hot reload quando content muda
- **IDE Support**: Autocompletion para data fields

---

## 8. Próximos Passos

1. [ ] **Tarefa 2**: Implementar `defineCollection` com Zod schema
2. [ ] **Tarefa 3**: Criar sistema de virtual modules
3. [ ] **Tarefa 4**: Implementar `getCollection` e `getEntry`
4. [ ] **Tarefa 5**: Adicionar geração automática de tipos
5. [ ] **Tarefa 6**: Atualizar plugin Vite com novos hooks
6. [ ] **Tarefa 7**: Implementar HMR para o novo sistema
7. [ ] **Tarefa 8**: Criar testes e documentação
8. [ ] **Tarefa 9**: Criar guia de migração

---

## 9. Referências

- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Vite Virtual Modules](https://vitejs.dev/guide/api-plugin.html#virtual-modules-convention)
- [Zod Documentation](https://zod.dev/)
