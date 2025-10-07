# Configuração do Plugin de Transformação Reativa no Inspector

## ✅ Configuração Atual

### 1. Symlink Criado
```bash
/inspector/node_modules/@jay-js/vite-plugin-reactive -> ../../../packages/vite-plugin-jayjs/dist
```

### 2. Vite Config Configurado
**Arquivo**: `/inspector/vite.config.js`

```javascript
import { defineConfig } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import jayjs from "@jay-js/vite-plugin-reactive";

export default defineConfig({
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  plugins: [
    jayjs({
      debug: true  // Ativa logs de transformação
    }),
    tailwindcss(),
  ],
  build: {
    minify: true,
  }
});
```

### 3. Código de Teste
**Arquivo**: `/inspector/src/pages/desire-state.ts`

```typescript
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function ComponentName() {
  const personAge = State(20);
  const classTest = State("bg-red-500");

  setInterval(() => {
    personAge.set(prev => prev + 1);
    console.log(`Idade atualizada para: ${personAge.value}`);
    if (personAge.value % 2 === 0) {
      classTest.set("bg-blue-500");
    } else {
      classTest.set("bg-red-500");
    }
  }, 500);

  return Box({
    className: classTest.value,
    children: `Idade: ${personAge.value}`,
  });
}
```

## 🔄 Transformação Esperada

### Código Original
```typescript
return Box({
  className: classTest.value,
  children: `Idade: ${personAge.value}`,
});
```

### Código Transformado (em tempo de compilação)
```typescript
import { State, Values } from "@jay-js/system";  // Values adicionado automaticamente

return Box({
  className: Values(() => classTest.value),
  children: Values(() => `Idade: ${personAge.value}`),
});
```

## 🚀 Como Rodar

### Modo Desenvolvimento
```bash
cd /home/ajcastello/projects/jay-js/inspector
npm run dev
```

### Verificar Logs de Transformação
Com `debug: true` no vite.config.js, você verá:
```
[Transform] Property "className" wrapped with Values()
[Transform] Property "children" wrapped with Values()
[Transformed] /home/ajcastello/projects/jay-js/inspector/src/pages/desire-state.ts
```

## ✅ Teste Manual Executado

```bash
$ node test-plugin.js

Plugin loaded: vite-plugin-jayjs-reactive
Transform function: function
[Transform] Property "children" wrapped with Values()
[Transformed] /test/desire-state.ts

=== TRANSFORMATION RESULT ===

import { Box } from "@jay-js/elements";
import { State, Values } from "@jay-js/system";

export function ComponentName() {
  const personAge = State(20);
  return Box({
    children: Values(() => `Idade: ${personAge.value}`)
  });
}
```

✅ **Transformação funcionando perfeitamente!**

## 📋 Checklist de Configuração

- [x] Plugin instalado/linkado em `inspector/node_modules`
- [x] Import adicionado no `vite.config.js`
- [x] Plugin adicionado ao array `plugins`
- [x] Debug mode ativado
- [x] Código de teste criado (`desire-state.ts`)
- [x] Base.ts atualizado com suporte reativo
- [x] Build dos pacotes concluído:
  - [x] `@jay-js/system`
  - [x] `@jay-js/elements`
  - [x] `@jay-js/vite-plugin-reactive`

## 🐛 Problemas Resolvidos

### 1. Plugin não encontrado
**Solução**: Criado symlink em `inspector/node_modules/@jay-js/vite-plugin-reactive`

### 2. `traverse is not a function`
**Solução**: Ajustado imports do @babel/traverse e @babel/generator:
```typescript
import traverseModule from "@babel/traverse";
import generateModule from "@babel/generator";

const traverse = (traverseModule as any).default || traverseModule;
const generate = (generateModule as any).default || generateModule;
```

### 3. Detector usando traverse incorretamente
**Solução**: Criado função recursiva `walk()` para percorrer AST sem precisar de scope/parentPath

## 🎯 Próximos Passos

1. Testar no navegador com `npm run dev`
2. Verificar se as atualizações reativas estão funcionando
3. Checar DevTools para ver se não há memory leaks
4. Validar que o `onunmount` está limpando as subscrições

## 📝 Notas

- O plugin só transforma arquivos `.ts` e `.tsx` por padrão
- Apenas arquivos que importam de `@jay-js/elements` ou `@jay-js/ui` são transformados
- Event handlers (`onclick`, `oninput`, etc.) NÃO são transformados
- Source maps são preservados para debugging
