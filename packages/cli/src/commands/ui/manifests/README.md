# Component Manifest System

Sistema de manifesto de componentes para instalação automatizada via CLI do Jay.js.

## 📋 Visão Geral

Este sistema implementa um manifesto completo de todos os 71 componentes disponíveis em `@jay-js/ui`, com mapeamento automático de dependências para suportar instalação no estilo ShadCN UI.

### Estrutura de Arquivos

```
manifests/
├── types.ts           # Definições TypeScript do manifesto
├── components.ts      # Registry completo com todos os 71 componentes
├── validate.ts        # Funções de validação e integridade
├── index.ts           # Exports públicos
└── README.md          # Esta documentação
```

## 🏗️ Arquitetura

### Types (`types.ts`)

Define a estrutura de dados do manifesto:

- **ComponentManifest**: Metadata completa de um componente
- **ComponentRegistry**: Registry versionado com todos os componentes
- **ComponentDependencies**: Mapeamento de dependências (components, handlers, utils, npm)
- **ComponentCategory**: Categorias de componentes (layout, form, navigation, etc.)
- **HandlerDependency**: Dependência de handler com suporte a prompt

### Components (`components.ts`)

Registry completo exportando `componentRegistry` com:

- **71 componentes** mapeados
- **42 componentes primários** (type: "primary")
- **29 sub-componentes** (type: "sub")
- **8 categorias**: layout, form, navigation, feedback, display, data, interactive, composition
- **3 handlers auxiliares**: handle-modal, handle-drawer, handle-toast

### Validate (`validate.ts`)

Funções de validação e análise:

- `validateRegistry()`: Valida o manifesto completo
- `validateComponent()`: Valida um componente individual
- `validateDependencies()`: Verifica dependências e órfãos
- `detectCircularDependencies()`: Detecta ciclos nas dependências
- `formatValidationReport()`: Gera relatório formatado
- `getManifestStats()`: Estatísticas do manifesto

## 📊 Categorização de Componentes

### Layout (16 componentes)
- **Primários**: card, modal, drawer, navbar, footer
- **Sub-componentes**: card-*, modal-*, drawer-*, navbar-component

### Form (10 componentes)
- button, checkbox, radio, toggle, text-input, text-area, select, file-input, date-picker, date-range-picker

### Navigation (16 componentes)
- **Primários**: breadcrumbs, tabs, steps, bottom-navigation, menu, dropdown
- **Sub-componentes**: tab-item, step-item, bottom-navigation-item, menu-*, dropdown-*

### Feedback (6 componentes)
- **Primários**: alert, toast, loading, progress, radial-progress
- **Sub-componentes**: toast-container

### Display (8 componentes)
- avatar, badge, divider, kbd, tooltip, indicator, indicator-item, link

### Data (11 componentes)
- **Primários**: timeline, diff, chat, collapse
- **Sub-componentes**: timeline-*, diff-*, chat-component, collapse-*

### Interactive (4 componentes)
- swap, swap-item, rating, range, resizable-splitter

### Composition (2 componentes)
- join, stack

## 🔗 Mapeamento de Dependências

### Dependências Automáticas

Todos os componentes possuem dependências automáticas de:

1. **Utilitário `cn.ts`**: Função de merge de classes CSS
2. **NPM packages**: `clsx` e `tailwind-merge`

### Dependências de Componentes

Componentes primários declaram seus sub-componentes:

```typescript
card: {
  dependencies: {
    components: ["card-title", "card-body", "card-actions", "card-description", "card-figure"],
    utils: ["cn"],
    npm: ["clsx", "tailwind-merge"]
  }
}
```

### Dependências de Handlers

3 componentes utilizam handlers auxiliares com prompt opcional:

```typescript
modal: {
  dependencies: {
    handlers: [{
      name: "handle-modal",
      description: "Controle programático do modal (open, close, toggle)",
      prompt: true  // Pergunta ao usuário se deseja instalar
    }]
  }
}
```

**Componentes com handlers:**
- `modal` → `handle-modal`
- `drawer` → `handle-drawer`
- `toast` → `handle-toast`

## 🔍 Validação do Manifesto

### Executar Validação

```typescript
import { componentRegistry } from './components';
import { validateRegistry, formatValidationReport } from './validate';

const result = validateRegistry(componentRegistry);
console.log(formatValidationReport(result));
```

### Verificações Executadas

1. **Estrutura básica**
   - Versão do registry
   - Data de atualização
   - Estrutura válida

2. **Validação de componentes**
   - Nome coincide com chave
   - Descrição presente e adequada
   - Categoria válida
   - Tipo válido (primary/sub)
   - Arquivos corretos (.tsx, .types.ts, index.ts)
   - Versão definida
   - Documentação (para primários)

3. **Validação de dependências**
   - Componentes dependentes existem
   - Sem dependências circulares
   - Sub-componentes não estão órfãos
   - Utilitário `cn` presente
   - Dependências npm corretas (clsx, tailwind-merge)

## 📈 Estatísticas

### Obter Estatísticas

```typescript
import { componentRegistry } from './components';
import { getManifestStats } from './validate';

const stats = getManifestStats(componentRegistry);
console.log(stats);
```

**Retorna:**
- Total de componentes
- Componentes primários vs sub-componentes
- Distribuição por categoria
- Componentes com handlers
- Total de dependências por tipo

## 🛠️ Manutenção

### Adicionar Novo Componente

1. **Editar `components.ts`**:

```typescript
"new-component": {
  name: "new-component",
  description: "Descrição do componente",
  category: "layout",  // ou outra categoria válida
  type: "primary",     // ou "sub"
  dependencies: {
    components: [],    // sub-componentes se houver
    handlers: [],      // handlers se necessário
    utils: ["cn"],     // sempre incluir cn
    npm: ["clsx", "tailwind-merge"]  // sempre incluir
  },
  files: {
    component: "new-component/new-component.tsx",
    types: "new-component/new-component.types.ts",
    index: "new-component/index.ts"
  },
  version: "1.0.0",
  docs: "https://jay-js.dev/docs/components/new-component"
}
```

2. **Executar validação**:

```bash
npm run validate:manifest
```

3. **Atualizar versão do registry**:

```typescript
export const componentRegistry: ComponentRegistry = {
  version: "1.1.0",  // Incrementar versão
  lastUpdated: "2026-01-27T10:00:00.000Z",  // Atualizar data
  // ...
}
```

### Adicionar Novo Handler

Se criar um novo handler auxiliar:

1. Adicionar o arquivo em `packages/ui/src/handlers/`
2. Atualizar componentes que o utilizam:

```typescript
dependencies: {
  handlers: [{
    name: "handle-new-feature",
    description: "Controle de nova funcionalidade",
    prompt: true  // Opcional
  }]
}
```

### Atualizar Dependências

Quando um componente mudar suas dependências:

1. Atualizar o manifesto
2. Incrementar a versão do componente
3. Executar validação
4. Atualizar testes se necessário

## ⚠️ Regras Importantes

### Nomenclatura

- **Chave**: deve coincidir exatamente com `manifest.name`
- **Arquivos**: seguir padrão `component-name/component-name.tsx`
- **Tipos**: sempre `component-name.types.ts`

### Categorias Válidas

```typescript
type ComponentCategory =
  | "layout"
  | "form"
  | "navigation"
  | "feedback"
  | "display"
  | "data"
  | "interactive"
  | "composition";
```

### Tipos de Componente

- **primary**: Componente principal, instalável diretamente
- **sub**: Sub-componente, instalado automaticamente com o primário

### Dependências Obrigatórias

**SEMPRE incluir**:
```typescript
dependencies: {
  utils: ["cn"],
  npm: ["clsx", "tailwind-merge"]
}
```

### Arquivos Obrigatórios

**SEMPRE definir**:
```typescript
files: {
  component: "path/component.tsx",
  types: "path/component.types.ts",
  index: "path/index.ts"
}
```

## 🧪 Testes

### Estrutura de Testes

```
tests/
├── manifest.test.ts          # Testes de integridade do manifesto
├── validation.test.ts        # Testes de validação
└── fixtures/
    ├── valid-manifest.ts     # Manifesto válido de exemplo
    └── invalid-manifest.ts   # Manifesto inválido para testes
```

### Executar Testes

```bash
# Todos os testes
npm test

# Apenas testes de manifesto
npm test -- manifest

# Com coverage
npm test -- --coverage
```

## 📚 Referências

### Documentação Base

- [UI_COMPONENTS_AUDIT.md](/jayjs-docs/audit/UI_COMPONENTS_AUDIT.md) - Auditoria completa dos 71 componentes
- [DEPENDENCY_PATTERNS_RESEARCH.md](/jayjs-docs/audit/DEPENDENCY_PATTERNS_RESEARCH.md) - Pesquisa de padrões de instalação

### Padrão de Implementação

Baseado no padrão **ShadCN UI** (Pattern 1):
- Instalação automática completa
- Resolução de dependências em árvore
- Sub-componentes instalados automaticamente
- Handlers opcionais com prompt

### Exemplos de Uso

```typescript
// Importar registry
import { componentRegistry } from './manifests';

// Buscar componente
const cardManifest = componentRegistry.components.card;

// Listar sub-componentes
const subComponents = cardManifest.dependencies.components;
// ['card-title', 'card-body', 'card-actions', 'card-description', 'card-figure']

// Verificar se tem handlers
const hasHandlers = cardManifest.dependencies.handlers?.length > 0;

// Obter arquivos para instalação
const files = cardManifest.files;
// { component: 'card/card.tsx', types: 'card/card.types.ts', index: 'card/index.ts' }
```

## 🔄 Versionamento

### Versão do Registry

- **Major** (X.0.0): Mudanças incompatíveis na estrutura
- **Minor** (1.X.0): Novos componentes ou funcionalidades
- **Patch** (1.0.X): Correções e ajustes

### Versão dos Componentes

Cada componente tem sua própria versão independente.

**Exemplo:**
```typescript
card: {
  version: "2.1.0",  // Componente card v2.1.0
  // ...
}

componentRegistry: {
  version: "1.5.0",  // Registry v1.5.0
  // ...
}
```

## 🚀 Próximos Passos

### Integração com CLI

Este manifesto será consumido por:

1. **Comando `add`**: Instalar componentes com dependências automáticas
2. **Comando `update`**: Atualizar componentes existentes
3. **Comando `list`**: Listar componentes disponíveis
4. **Comando `info`**: Informações detalhadas de um componente

### Features Planejadas

- [ ] Suporte a templates de componentes
- [ ] Validação de arquivos no filesystem
- [ ] Geração automática de manifesto via análise de código
- [ ] Versionamento semântico automático
- [ ] Migração automatizada entre versões

## 📞 Suporte

Para dúvidas ou problemas:
1. Consultar esta documentação
2. Executar validação do manifesto
3. Verificar auditoria de componentes
4. Abrir issue no repositório
