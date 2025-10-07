# Planejamento: Plugin de Transformação Automática de Estados

## Objetivo

Criar um plugin Vite que detecte automaticamente o uso de estados reativos (`.value`) e transforme o código em tempo de compilação para envolver essas expressões com `Values()`, garantindo reatividade sem overhead de runtime.

## Análise dos Requisitos

### Casos de Uso

#### 1. Propriedades Diretas
```typescript
// ANTES (código do desenvolvedor)
return Box({
  children: `Idade: ${personAge.value}`,
  className: personAge.value > 18 ? 'adult' : 'minor',
  style: { color: themeColor.value }
});

// DEPOIS (transformado automaticamente)
return Box({
  children: Values(() => `Idade: ${personAge.value}`),
  className: Values(() => personAge.value > 18 ? 'adult' : 'minor'),
  style: { color: Values(() => themeColor.value) }
});
```

#### 2. Callbacks de Eventos
```typescript
// ANTES
return Button({
  onclick: () => alert(`Idade atual: ${personAge.value}`)
});

// DEPOIS
return Button({
  onclick: () => alert(`Idade atual: ${personAge.value}`)
  // Nota: callbacks NÃO devem ser transformados, apenas propriedades reativas
});
```

#### 3. Arrays e Estruturas Aninhadas
```typescript
// ANTES
return Box({
  children: [
    Typography({ children: `Idade: ${personAge.value}` }),
    Button({
      className: personAge.value > 18 ? 'btn-adult' : 'btn-minor',
      children: 'Clique aqui'
    })
  ]
});

// DEPOIS
return Box({
  children: [
    Typography({ children: Values(() => `Idade: ${personAge.value}`) }),
    Button({
      className: Values(() => personAge.value > 18 ? 'btn-adult' : 'btn-minor'),
      children: 'Clique aqui'
    })
  ]
});
```

## Arquitetura do Plugin

### 1. Plugin Vite
```typescript
// packages/vite-plugin-jayjs/src/index.ts
export function jayJsReactivePlugin(): Plugin {
  return {
    name: 'vite-plugin-jayjs-reactive',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('.ts') && !id.endsWith('.tsx')) return null;
      return transformReactiveCode(code, id);
    }
  };
}
```

### 2. Parser AST
- **Biblioteca**: `@babel/parser` + `@babel/traverse`
- **Detecção**: Padrão `*.value` em expressões
- **Contexto**: Apenas em propriedades de componentes

### 3. Transformador
```typescript
function transformReactiveCode(code: string, filename: string): TransformResult {
  const ast = parse(code);

  traverse(ast, {
    ObjectProperty(path) {
      if (isComponentProperty(path)) {
        if (hasStateAccess(path.node.value)) {
          wrapWithValues(path.node.value);
        }
      }
    }
  });

  return generate(ast);
}
```

### 4. Detecção de Propriedades Reativas
- `children`: string | Node | Array
- `className`: string
- `style`: object com propriedades CSS
- `dataset`: object
- Propriedades HTML nativas

### 5. Detecção de State Access
```typescript
function hasStateAccess(node: Node): boolean {
  let found = false;

  traverse(node, {
    MemberExpression(path) {
      if (path.node.property.name === 'value') {
        // Verifica se é um State acessando .value
        found = true;
      }
    }
  });

  return found;
}
```

## Integração com Sistema Existente

### State (packages/system/src/state/core/state.ts)
- Usa `subscriberManager` para gerenciar assinaturas
- Getter `value` registra automaticamente o subscriber atual (linha 149-165)
- Sistema de `sub/unsub` já implementado

### Base (packages/elements/src/base/base.ts)
- Lifecycle hooks `onmount`/`onunmount` (linhas 19-23)
- Detecta funções com nome `_set_value_effect` (linha 31-32)
- Já possui suporte para funções reativas em `className`

### Values Helper
```typescript
// packages/system/src/state/helpers/values.ts
export function Values<T>(fn: () => T): Function {
  const effectFn = function _set_value_effect(element: HTMLElement, prop: string) {
    const subscriptionId = uniKey();

    // Executa e captura estados acessados
    const result = fn();

    // Atualiza propriedade
    (element as any)[prop] = result;

    // Cleanup no unmount
    if ('onunmount' in element) {
      const originalUnmount = (element as any).onunmount;
      (element as any).onunmount = () => {
        // Cleanup de todas as subscrições registradas
        cleanupSubscriptions(subscriptionId);
        originalUnmount?.();
      };
    }
  };

  Object.defineProperty(effectFn, 'name', { value: '_set_value_effect' });
  return effectFn;
}
```

## Gerenciamento de Ciclo de Vida

### Auto-Injection de Lifecycle
```typescript
// Transformação automática adiciona lifecycle management
return Box({
  children: Values(() => `Idade: ${personAge.value}`),
  onmount: function() {
    // Plugin injeta automaticamente se não existir
  },
  onunmount: function() {
    // Cleanup automático de todas as subscrições
  }
});
```

### Cleanup Automático
- Cada `Values()` registra IDs de subscrição
- `onunmount` automaticamente chama `state.unsub(id)` para todos
- Evita vazamentos de memória

## Otimizações

### 1. Evitar Subscrições Duplicadas
```typescript
// Cache de expressões transformadas
const transformCache = new Map<string, string>();

function wrapWithValues(expression: string): string {
  const hash = generateHash(expression);
  if (transformCache.has(hash)) {
    return transformCache.get(hash);
  }

  const result = `Values(() => ${expression})`;
  transformCache.set(hash, result);
  return result;
}
```

### 2. Detecção de Escopo
- Apenas transformar propriedades de componentes Jay JS
- Não transformar código JavaScript genérico
- Detectar imports de `@jay-js/elements` ou `@jay-js/ui`

### 3. Compilação Condicional
```typescript
// Apenas em desenvolvimento
if (import.meta.env.DEV) {
  // Warnings e debugging
}

// Produção: código otimizado sem checks extras
```

## Casos Especiais

### Callbacks NÃO Devem Ser Transformados
```typescript
// CORRETO - não transformar
onclick: () => alert(personAge.value)

// Callback usa valor atual no momento da execução
// Não precisa de reatividade - é execução sob demanda
```

### Propriedades Computadas
```typescript
// ANTES
style: {
  width: `${width.value}px`,
  height: `${height.value}px`
}

// DEPOIS - transformar cada propriedade individualmente
style: {
  width: Values(() => `${width.value}px`),
  height: Values(() => `${height.value}px`)
}
```

### Loops e Mapeamentos
```typescript
// ANTES
children: items.value.map(item =>
  Box({ children: item.name })
)

// DEPOIS
children: Values(() =>
  items.value.map(item =>
    Box({ children: item.name })
  )
)
```

## Tarefas de Implementação

### Fase 1: Estrutura Base
1. ✅ Criar package `packages/vite-plugin-jayjs/`
2. ✅ Configurar TypeScript e dependências (Babel, parser)
3. ✅ Implementar plugin Vite básico
4. ✅ Adicionar testes unitários

### Fase 2: Parser e Detecção
5. ✅ Implementar AST parser para código TypeScript
6. ✅ Criar detector de propriedades de componentes
7. ✅ Implementar detecção de padrão `.value`
8. ✅ Validar escopo (apenas componentes Jay JS)

### Fase 3: Transformação
9. ✅ Implementar `wrapWithValues()` para propriedades simples
10. ✅ Suporte para template literals
11. ✅ Suporte para expressões condicionais
12. ✅ Suporte para objetos (style, dataset)
13. ✅ Suporte para arrays aninhados

### Fase 4: Helper Values
14. ✅ Implementar helper `Values()` se não existir
15. ✅ Integração com `subscriberManager`
16. ✅ Sistema de auto-subscrição
17. ✅ Detecção de múltiplos estados em uma expressão

### Fase 5: Lifecycle Management
18. ✅ Auto-injection de `onmount` quando necessário
19. ✅ Auto-injection de `onunmount` para cleanup
20. ✅ Tracking de subscrições por componente
21. ✅ Cleanup automático em unmount

### Fase 6: Otimização
22. ✅ Cache de transformações
23. ✅ Evitar subscrições duplicadas
24. ✅ Minimizar overhead de runtime
25. ✅ Tree-shaking de código não utilizado

### Fase 7: Testes
26. ✅ Testes para casos simples
27. ✅ Testes para loops e condicionais
28. ✅ Testes para callbacks (não devem transformar)
29. ✅ Testes de vazamento de memória
30. ✅ Testes de performance

### Fase 8: Documentação
31. ✅ Documentar configuração do plugin
32. ✅ Exemplos de uso
33. ✅ Casos de uso avançados
34. ✅ Troubleshooting

## Estrutura de Arquivos

```
packages/vite-plugin-jayjs/
├── src/
│   ├── index.ts                    # Entry point do plugin
│   ├── parser/
│   │   ├── ast-parser.ts           # Parser AST
│   │   ├── detector.ts             # Detecta .value
│   │   └── validator.ts            # Valida escopo
│   ├── transformer/
│   │   ├── transform.ts            # Transformação principal
│   │   ├── wrapper.ts              # Wrap com Values()
│   │   └── lifecycle.ts            # Injection de lifecycle
│   ├── optimizer/
│   │   ├── cache.ts                # Cache de transformações
│   │   └── dedup.ts                # Deduplicação
│   └── types/
│       └── index.ts                # Type definitions
├── tests/
│   ├── parser.test.ts
│   ├── transformer.test.ts
│   ├── lifecycle.test.ts
│   └── integration.test.ts
├── package.json
├── tsconfig.json
├── README.md
└── CHANGELOG.md
```

## Configuração de Uso

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import jayJsReactive from '@jay-js/vite-plugin-reactive';

export default defineConfig({
  plugins: [
    jayJsReactive({
      // Opções
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['node_modules/**'],
      debug: false
    })
  ]
});
```

## Métricas de Sucesso

1. **Performance**: Transformação em < 50ms para arquivos médios
2. **Precisão**: 99%+ de detecção correta de uso de estados
3. **Zero Overhead**: Sem impacto em runtime para código não-reativo
4. **Compatibilidade**: 100% backward compatible com código existente
5. **Memory Safety**: Zero vazamentos de memória em testes

## Considerações de Segurança

1. Validar código apenas em escopo de componentes Jay JS
2. Não transformar bibliotecas de terceiros
3. Sanitizar expressões antes de transformar
4. Fail-safe: retornar código original se transformação falhar

## Roadmap

- **v1.0**: Implementação básica (propriedades simples)
- **v1.1**: Suporte completo para estruturas aninhadas
- **v1.2**: Otimizações de performance
- **v1.3**: Debugging tools e source maps
- **v2.0**: Análise estática avançada e otimizações agressivas

## Referências

- Svelte Compiler: Reatividade em tempo de compilação
- SolidJS: Fine-grained reactivity
- Vue Compiler: Template transformation
- Babel Plugin Handbook: AST transformations
