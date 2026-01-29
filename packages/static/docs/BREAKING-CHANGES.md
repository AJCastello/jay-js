# Breaking Changes - Content Collections API v1.0

Este documento lista todas as breaking changes introduzidas pela nova Content Collections API.

## Resumo das Mudanças

A v1.0 introduz uma nova API de Content Collections inspirada no Astro, substituindo completamente o sistema anterior baseado em `useCollection()`.

---

## 1. Remoção do Pattern `useCollection()`

### Antes (v0.x)
```typescript
// Detecção via regex em tempo de transform
Blog.collection = useCollection<Post>({
  dir: 'blog',
  metadata: ['title', 'date', 'slug'],
});
```

### Depois (v1.x)
```typescript
// Configuração explícita em content/config.ts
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
```

### Migração
- Remover todas as chamadas `useCollection()` do código
- Criar arquivo `src/content/config.ts`
- Definir schemas Zod para cada coleção

---

## 2. Arquivo `content/config.ts` Obrigatório

### Antes (v0.x)
Não era necessário nenhum arquivo de configuração.

### Depois (v1.x)
O arquivo `src/content/config.ts` é **obrigatório** e deve exportar:
```typescript
export const collections = {
  // suas coleções aqui
};
```

### Migração
Criar o arquivo conforme exemplo acima.

---

## 3. Schema Zod Obrigatório

### Antes (v0.x)
Metadados eram opcionais e não validados:
```typescript
useCollection({ dir: 'blog', metadata: ['title'] });
```

### Depois (v1.x)
Toda coleção deve ter um schema Zod:
```typescript
defineCollection({
  schema: z.object({
    title: z.string(),
    // todos os campos devem ser declarados
  }),
});
```

### Migração
- Analisar frontmatter existente dos arquivos MD
- Criar schema Zod correspondente
- Adicionar `.optional()` para campos opcionais
- Usar `.default()` para valores padrão

---

## 4. Arquivos `.collection.js` Não São Mais Gerados

### Antes (v0.x)
O plugin gerava arquivos físicos:
```
src/content/
├── blog/
│   ├── post-1.md
│   └── post-2.md
└── blog.collection.js  ← Gerado automaticamente
```

### Depois (v1.x)
Utiliza virtual modules (nenhum arquivo gerado):
```
src/content/
├── config.ts
└── blog/
    ├── post-1.md
    └── post-2.md
```

### Migração
- Remover arquivos `.collection.js` e `.collection.json` do projeto
- Atualizar `.gitignore` se necessário
- Atualizar imports (ver item 5)

---

## 5. Nova Forma de Acessar Entries

### Antes (v0.x)
```typescript
import posts from '../content/blog.collection.js';

posts.forEach(post => {
  console.log(post.title); // Propriedades flat
});
```

### Depois (v1.x)
```typescript
import { getCollection } from '@jay-js/static';

const posts = await getCollection('blog');

posts.forEach(post => {
  console.log(post.data.title); // Dados em `data`
  console.log(post.slug);       // Slug separado
  console.log(post.id);         // ID único
});
```

### Migração
- Substituir imports de `.collection.js` por `getCollection()`
- Acessar dados via `entry.data.campo` ao invés de `entry.campo`
- Métodos são agora `async` - adicionar `await`

---

## 6. Nova Estrutura de Entry

### Antes (v0.x)
```typescript
// Propriedades flat no objeto
{
  title: "Meu Post",
  date: "2024-01-01",
  content: "<p>...</p>",
  slug: "meu-post"
}
```

### Depois (v1.x)
```typescript
// Estrutura organizada
{
  id: "meu-post",
  slug: "meu-post",
  collection: "blog",
  body: "# Meu Post\n...",  // Conteúdo raw
  data: {
    title: "Meu Post",
    date: Date,  // Parsed para Date real
  },
  render(): Promise<RenderedContent>
}
```

### Migração
- `entry.campo` → `entry.data.campo`
- `entry.content` → `await entry.render()` para HTML
- `entry.content` → `entry.body` para Markdown raw

---

## 7. Métodos Assíncronos

### Antes (v0.x)
```typescript
// Síncrono
import posts from '../content/blog.collection.js';
const first = posts[0];
```

### Depois (v1.x)
```typescript
// Assíncrono
const posts = await getCollection('blog');
const post = await getEntry('blog', 'my-post');
const { html } = await post.render();
```

### Migração
- Adicionar `async/await` onde necessário
- Componentes que usam collections devem ser async

---

## 8. Import de Zod

### Antes (v0.x)
```typescript
// Não utilizava Zod
```

### Depois (v1.x)
```typescript
// Importar z de @jay-js/static
import { z } from '@jay-js/static';

// NÃO fazer:
import { z } from 'zod'; // ❌ Evitar import direto
```

### Migração
- Instalar `zod` como dependência se não existir
- Importar `z` de `@jay-js/static`

---

## 9. Funcionalidades Removidas

As seguintes funcionalidades foram removidas:

| Funcionalidade | Alternativa |
|----------------|-------------|
| `useCollection()` | `defineCollection()` + `getCollection()` |
| `metadata` array para filtrar campos | Schema Zod define campos explicitamente |
| Geração de `.collection.js` | Virtual modules |
| `format: 'json'` em useCollection | `type: 'data'` em defineCollection |

---

## 10. Novos Requisitos

### Dependências
```json
{
  "dependencies": {
    "@jay-js/static": "^1.0.0",
    "zod": "^3.22.0"
  }
}
```

### TypeScript
- Versão mínima: TypeScript 5.0+
- `strict: true` recomendado para melhor inferência

### Estrutura de Pastas
```
src/
├── content/
│   ├── config.ts      ← OBRIGATÓRIO
│   ├── blog/          ← Uma pasta por coleção
│   │   ├── post-1.md
│   │   └── post-2.md
│   └── authors/       ← Coleção de dados (JSON)
│       ├── john.json
│       └── jane.json
```

---

## Checklist de Migração

- [ ] Instalar `zod` como dependência
- [ ] Criar `src/content/config.ts`
- [ ] Definir schemas Zod para cada coleção
- [ ] Remover todas as chamadas `useCollection()`
- [ ] Remover arquivos `.collection.js/json` gerados
- [ ] Atualizar imports para usar `getCollection()`/`getEntry()`
- [ ] Alterar `entry.campo` para `entry.data.campo`
- [ ] Adicionar `async/await` onde necessário
- [ ] Atualizar tipos TypeScript
- [ ] Testar todas as páginas que usam collections

---

## Suporte

Para ajuda com migração:
- [Documentação](./CONTENT-COLLECTIONS-ARCHITECTURE.md)
- [Exemplos](../examples/)
- [Issues no GitHub](https://github.com/AJCastello/jay-js/issues)
