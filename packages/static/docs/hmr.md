# Hot Module Replacement (HMR) para Content Collections

O sistema de HMR do `@jay-js/static` permite atualização instantânea durante o desenvolvimento quando arquivos de conteúdo são modificados.

## Funcionalidades

### Detecção Automática de Mudanças

O plugin detecta automaticamente mudanças em:

- **Arquivos de conteúdo** (`.md`, `.mdx`) dentro dos diretórios de coleção
- **Arquivo de configuração** (`content.config.ts`)

### Tipos de Eventos

| Evento | Descrição |
|--------|-----------|
| `add` | Novo arquivo adicionado |
| `change` | Arquivo existente modificado |
| `unlink` | Arquivo removido |

## Como Funciona

### 1. Watchers

Quando o servidor de desenvolvimento inicia, watchers são configurados para:

```
content/
├── blog/           ← Watched
│   ├── post-1.md   ← Detecta add/change/unlink
│   └── post-2.md
└── docs/           ← Watched
    └── intro.md
```

### 2. Fluxo de Atualização

```
Arquivo .md alterado
       ↓
Plugin detecta mudança
       ↓
Coleção é re-escaneada
       ↓
Virtual module é invalidado
       ↓
Evento HMR enviado ao cliente
       ↓
Página é atualizada
```

### 3. Eventos Customizados

O plugin emite eventos WebSocket customizados:

```typescript
// Coleção atualizada
{
  type: "custom",
  event: "jay-js:collection-update",
  data: {
    collection: "blog",
    file: "new-post.md",
    changeType: "add",
    timestamp: 1706540800000
  }
}

// Configuração alterada
{
  type: "custom",
  event: "jay-js:config-change",
  data: { timestamp: 1706540800000 }
}

// Tipos regenerados
{
  type: "custom",
  event: "jay-js:types-regenerated",
  data: { path: ".jay-js/types.d.ts", timestamp: 1706540800000 }
}
```

## Logs de Console

Durante o desenvolvimento, logs informativos são exibidos:

```
✅ [jay-js:hmr] HMR enabled for Content Collections
ℹ️  [jay-js:hmr] Watching 3 collection directories
📝 [jay-js:hmr] blog/new-post.md (change)
✅ [jay-js:hmr] Collection "blog" updated (5 entries)
➕ [jay-js:hmr] docs/new-page.md (add)
🗑️  [jay-js:hmr] blog/old-post.md (unlink)
✅ [jay-js:hmr] content.config.ts reloaded
✅ [jay-js:hmr] Types regenerated: .jay-js/types.d.ts
```

## API do HMR Service

### Importação

```typescript
import {
  hmrService,
  HMR_EVENTS,
  type HMRUpdatePayload
} from "@jay-js/static/vite-plugin";
```

### Métodos Principais

#### `hmrService.initialize(server, root)`

Inicializa o serviço HMR com o servidor Vite.

```typescript
configureServer(server) {
  hmrService.initialize(server, config.root);
}
```

#### `hmrService.handleContentChange(collection, file, changeType, entryCount)`

Processa uma mudança de arquivo de conteúdo.

```typescript
hmrService.handleContentChange("blog", "/path/to/post.md", "change", 10);
```

#### `hmrService.invalidateVirtualModule(collectionName)`

Invalida o virtual module de uma coleção.

```typescript
hmrService.invalidateVirtualModule("blog");
// Invalida: virtual:collections/blog
```

#### `hmrService.triggerFullReload(reason?)`

Força um reload completo da página.

```typescript
hmrService.triggerFullReload("Schema changed");
```

### Constantes de Eventos

```typescript
HMR_EVENTS = {
  COLLECTION_UPDATE: "jay-js:collection-update",
  COLLECTIONS_RELOAD: "jay-js:collections-reload",
  CONFIG_CHANGE: "jay-js:config-change",
  TYPES_REGENERATED: "jay-js:types-regenerated",
}
```

### Estatísticas

```typescript
const stats = hmrService.getStats();
// {
//   totalUpdates: 42,
//   collectionUpdates: Map { "blog" => 30, "docs" => 12 },
//   lastUpdate: 1706540800000,
//   configReloads: 2
// }
```

## Escutando Eventos no Cliente

Você pode escutar eventos HMR no lado do cliente:

```typescript
if (import.meta.hot) {
  import.meta.hot.on("jay-js:collection-update", (data) => {
    console.log(`Collection ${data.collection} was updated`);
    // Reagir à atualização...
  });

  import.meta.hot.on("jay-js:config-change", () => {
    console.log("Content config changed, page will reload");
  });
}
```

## Comportamento por Tipo de Mudança

### Mudança em arquivo `.md`

1. ✅ Arquivo é re-parseado
2. ✅ Coleção é atualizada no store
3. ✅ Virtual module é invalidado
4. ✅ Evento customizado é enviado
5. ⚠️ Página faz full-reload (sem HMR granular no core ainda)

### Mudança em `content.config.ts`

1. ✅ Configuração é recarregada
2. ✅ Validação é executada
3. ✅ Todas as coleções são reprocessadas
4. ✅ Tipos são regenerados
5. ✅ Full-reload é disparado

### Adição de novo arquivo `.md`

1. ✅ Arquivo é detectado pelo watcher
2. ✅ Coleção é re-escaneada
3. ✅ Nova entry aparece no store
4. ✅ Virtual module é invalidado
5. ✅ Evento de `add` é enviado

### Remoção de arquivo `.md`

1. ✅ Arquivo é detectado como removido
2. ✅ Coleção é re-escaneada
3. ✅ Entry é removida do store
4. ✅ Virtual module é invalidado
5. ✅ Evento de `unlink` é enviado

## Troubleshooting

### Mudanças não são detectadas

1. Verifique se o diretório está configurado corretamente em `content.config.ts`
2. Verifique se o arquivo tem extensão `.md` ou `.mdx`
3. Reinicie o servidor de desenvolvimento

### Muitos reloads

O sistema faz `full-reload` atualmente. Para HMR granular (sem reload), será necessário implementar HMR no core do JayJS.

### Logs não aparecem

O logging está habilitado apenas em `NODE_ENV=development`. Para debug extra:

```bash
DEBUG=1 npm run dev
```

## Limitações Atuais

1. **Full-reload**: Atualmente o sistema faz reload completo da página quando conteúdo muda
2. **Sem preservação de estado**: Estado de componentes é perdido no reload
3. **Virtual modules apenas**: HMR funciona via invalidação de virtual modules

## Roadmap

- [ ] HMR granular no core do JayJS
- [ ] Preservação de estado entre updates
- [ ] Suporte a partial hydration
- [ ] Métricas de performance de HMR
