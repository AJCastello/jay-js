# 🛠️ Jay JS DevTools

Ferramentas de desenvolvimento para Jay JS - inspeção de componentes, monitoramento de states, queries e mais.

## ✨ Recursos

- 🎯 **Inspector**: Click-to-source para abrir componentes no editor
- 📊 **State Panel**: Monitorar states em tempo real _(em desenvolvimento)_
- 🔄 **Query Panel**: Visualizar cache e requests _(em breve)_
- 🛤️ **Router Panel**: Monitorar navegação _(em breve)_

## 📦 Instalação

```bash
npm install @jay-js/devtools --save-dev
```

## 🚀 Uso

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { jayJsDevtools } from '@jay-js/devtools';

export default defineConfig({
  plugins: [
    jayJsDevtools({
      // Ativar módulos
      inspector: true,
      statePanel: true,

      // Configuração do inspector
      editor: 'code', // 'vscode' | 'code' | 'cursor' | 'webstorm' | 'atom'
      activationKey: 'shift+click', // 'click' | 'shift+click' | 'ctrl+click' | 'alt+click'

      // Callback customizado ao clicar em um elemento inspecionado
      onInspectorClick: (data) => {
        console.log('Clicked:', data.file, data.line, data.column);
        // Retorne true para bloquear a abertura no editor
        // return true;
      },

      // Se true, nunca abre o editor automaticamente
      preventOpenEditor: false,

      // Estilos customizados do overlay
      overlayStyles: {
        backgroundColor: 'rgba(65, 184, 131, 0.2)',
        borderColor: '#41b883',
        borderWidth: '2px',
        borderStyle: 'solid',
        opacity: 0.8,
      },

      // Padrões de arquivos
      include: ['src/**/*.{ts,tsx,js,jsx}'],
      exclude: ['**/*.test.*', '**/*.spec.*'],
    }),
  ],
});
```

## ⌨️ Atalhos de Teclado

| Atalho | Ação |
|--------|------|
| `Shift+Alt+D` | Toggle DevTools panel |
| `Shift+Click` | Abrir componente no editor (com inspector ativo) |

## 🔧 Opções de Configuração

| Opção | Tipo | Default | Descrição |
|-------|------|---------|-----------|
| `enabled` | `boolean` | `true` em dev | Ativar/desativar devtools |
| `inspector` | `boolean` | `true` | Ativar click-to-source inspector |
| `statePanel` | `boolean` | `true` | Ativar painel de states |
| `queryPanel` | `boolean` | `false` | Ativar painel de queries |
| `routerPanel` | `boolean` | `false` | Ativar painel de rotas |
| `editor` | `string` | `'code'` | Editor para abrir arquivos |
| `activationKey` | `string` | `'shift+click'` | Tecla de ativação do inspector |
| `onInspectorClick` | `function` | `undefined` | Callback ao clicar em elemento (veja abaixo) |
| `preventOpenEditor` | `boolean` | `false` | Bloquear abertura automática no editor |
| `overlayStyles` | `object` | _veja acima_ | Estilos do overlay |
| `include` | `string[]` | `['src/**/*.{ts,tsx,js,jsx}']` | Padrões de inclusão |
| `exclude` | `string[]` | `['**/*.test.*', ...]` | Padrões de exclusão |

## 🎯 Callback `onInspectorClick`

O callback `onInspectorClick` permite interceptar cliques no inspector e executar lógica customizada:

```typescript
interface InspectorClickData {
  component: string;  // Nome do componente
  file: string;       // Caminho absoluto do arquivo
  line: number;       // Número da linha
  column: number;     // Número da coluna
  isJsx: boolean;     // Se é um elemento JSX
}

// Exemplo: Log simples
onInspectorClick: (data) => {
  console.log(`Component: ${data.component}`);
  console.log(`File: ${data.file}:${data.line}:${data.column}`);
}

// Exemplo: Bloquear abertura no editor
onInspectorClick: (data) => {
  myCustomHandler(data);
  return true; // Retornar true bloqueia a abertura no editor
}

// Exemplo: Integração customizada
onInspectorClick: (data) => {
  // Enviar para ferramenta externa, API, etc.
  fetch('/my-api/track-click', {
    method: 'POST',
    body: JSON.stringify(data)
  });
  // Não retorna true, então abre no editor normalmente
}
```

## 🧩 Criando Painéis Customizados

Você pode criar painéis customizados para o devtools:

```typescript
import type { DevtoolsPanel } from '@jay-js/devtools/runtime';

const myPanel: DevtoolsPanel = {
  id: 'my-panel',
  name: 'Meu Painel',

  init() {
    console.log('Painel inicializado');
  },

  destroy() {
    console.log('Painel destruído');
  },

  render() {
    const container = document.createElement('div');
    container.innerHTML = '<h3>Conteúdo do meu painel</h3>';
    return container;
  },
};

// Registrar no runtime
if (window.__JAYJS_DEVTOOLS__) {
  window.__JAYJS_DEVTOOLS__.registerPanel(myPanel);
}
```

## 📝 API do Runtime

```typescript
// Acessar o runtime globalmente
const devtools = window.__JAYJS_DEVTOOLS__;

// Métodos disponíveis
devtools.toggle();           // Alterna visibilidade
devtools.open();             // Abre o devtools
devtools.close();            // Fecha o devtools
devtools.isVisible();        // Verifica se está aberto
devtools.getConfig();        // Obtém configuração
devtools.registerPanel(p);   // Registra um painel
devtools.unregisterPanel(id); // Remove um painel
devtools.getPanel(id);       // Obtém um painel por ID
```

## 📄 Licença

MIT
