# Sistema de Resolução Automática de Dependências

Sistema completo de resolução automática de dependências de componentes para a CLI do Jay.js.

## 📋 Visão Geral

Este sistema permite que ao instalar um componente, todas as suas dependências (sub-componentes, handlers e utilitários) sejam automaticamente resolvidas e instaladas na ordem correta.

## 🏗️ Arquitetura

### Módulos Criados

```
modules/
├── resolve-dependencies.ts    # Motor de resolução de dependências
├── download-handlers.ts        # Download de handlers auxiliares
├── download-utils.ts           # Download de utilitários compartilhados
├── download-components.ts      # Download orquestrado (atualizado)
└── __tests__/
    └── resolve-dependencies.test.ts
```

## 🔧 Funcionalidades

### 1. Resolução Automática de Dependências

**Função principal:** `resolveDependencies(componentNames, options)`

**Recursos:**
- ✅ Resolução recursiva de sub-componentes
- ✅ Detecção automática de handlers necessários
- ✅ Inclusão de utilitários compartilhados
- ✅ Prevenção de duplicatas
- ✅ Ordenação topológica (dependências primeiro)
- ✅ Suporte a dependências opcionais
- ✅ Validação de componentes inexistentes

**Exemplo:**
```typescript
const result = resolveDependencies(['modal'], { includeOptional: false });
// result.components = ['modal-box', 'modal-backdrop', 'modal']
// result.handlers = [{ name: 'handle-modal', ... }]
// result.utils = ['cn']
// result.npm = ['clsx', 'tailwind-merge']
```

### 2. Download de Handlers

**Módulo:** `download-handlers.ts`

**Recursos:**
- ✅ Download de handlers auxiliares
- ✅ Verificação de existência (evita sobrescrever)
- ✅ Instalação em `src/handlers/`
- ✅ Logging detalhado
- ✅ Tratamento de erros

**Handlers disponíveis:**
- `handle-modal` - Controle programático de modais
- `handle-drawer` - Controle programático de gavetas
- `handle-toast` - Sistema de notificações toast

### 3. Download de Utilitários

**Módulo:** `download-utils.ts`

**Recursos:**
- ✅ Download de utilitários compartilhados
- ✅ Verificação de existência
- ✅ Instalação em `src/lib/`
- ✅ Helper específico para `cn.ts`

**Utilitários disponíveis:**
- `cn` - Função de merge de classes CSS (usado por TODOS os componentes)

### 4. Flags Opcionais

Novos flags disponíveis no comando `jayjs ui add`:

```bash
# Incluir sub-componentes opcionais
jayjs ui add modal --with-optional

# Instalar apenas componentes (sem handlers/utils)
jayjs ui add modal --components-only

# Modo dry-run (mostrar sem instalar)
jayjs ui add modal --dry-run

# Ocultar árvore de dependências
jayjs ui add modal --no-tree
```

### 5. Logging Detalhado

**Output do terminal:**
```
📦 Instalando componentes: modal

Dependências resolvidas:
  ├─ modal (component)
  │   ├─ modal-box (component)
  │   ├─ modal-backdrop (component)
  │   ├─ handle-modal (handler)
  │   └─ cn (utility)

Resumo:
  • 3 componente(s)
  • 1 handler(s)
  • 1 utilitário(s)
  • 2 pacote(s) npm

⬇️  Baixando componentes...
  ✓ Componente modal-box instalado
  ✓ Componente modal-backdrop instalado
  ✓ Componente modal instalado

⬇️  Baixando handlers...
  ✓ Handler handle-modal instalado

⬇️  Baixando utilitários...
  ℹ cn já existe - pulando

✅ Instalação concluída!
  • 3 componente(s) instalado(s)
  • 1 handler(s) instalado(s)
  • 0 utilitário(s) instalado(s)

⚠️  Dependências npm necessárias:
  • clsx
  • tailwind-merge

Instale com: npm install clsx tailwind-merge

💡 Dica: Importe os componentes onde necessário no seu projeto
```

## 📚 API

### resolveDependencies()

```typescript
interface ResolutionOptions {
  includeOptional?: boolean;
  componentsOnly?: boolean;
  registry?: ComponentRegistry;
}

interface ResolutionResult {
  components: string[];
  handlers: HandlerDependency[];
  utils: string[];
  npm: string[];
  tree: DependencyNode[];
}

function resolveDependencies(
  componentNames: string[],
  options?: ResolutionOptions
): ResolutionResult
```

### downloadHandlers()

```typescript
interface HandlerDownloadResult {
  downloaded: string[];
  skipped: string[];
  failed: string[];
}

async function downloadHandlers(
  handlers: HandlerDependency[],
  targetDir?: string
): Promise<HandlerDownloadResult>
```

### downloadUtils()

```typescript
interface UtilsDownloadResult {
  downloaded: string[];
  skipped: string[];
  failed: string[];
}

async function downloadUtils(
  utils: string[],
  targetDir?: string
): Promise<UtilsDownloadResult>
```

### downloadComponents()

```typescript
interface DownloadOptions extends ResolutionOptions {
  dryRun?: boolean;
  showTree?: boolean;
}

interface DownloadResult {
  components: { downloaded: string[]; skipped: string[]; failed: string[] };
  handlers: { downloaded: string[]; skipped: string[]; failed: string[] };
  utils: { downloaded: string[]; skipped: string[]; failed: string[] };
}

async function downloadComponents(
  componentNames: string[],
  options?: DownloadOptions
): Promise<DownloadResult>
```

## 🧪 Casos de Teste

### 1. Componente Simples

```bash
jayjs ui add button
```

**Resultado:**
- ✅ Instala `button`
- ✅ Instala `cn` (utilitário)
- ⚠️ Avisa sobre `clsx` e `tailwind-merge`

### 2. Componente Composto

```bash
jayjs ui add modal
```

**Resultado:**
- ✅ Instala `modal`, `modal-box`, `modal-backdrop`
- ✅ Instala `handle-modal` (handler)
- ✅ Instala `cn` (utilitário)
- ⚠️ Avisa sobre dependências npm

### 3. Múltiplos Componentes

```bash
jayjs ui add button modal card
```

**Resultado:**
- ✅ Instala todos os componentes + dependências
- ✅ Evita duplicatas (cn instalado apenas 1 vez)
- ✅ Ordem correta de instalação

### 4. Modo Dry-Run

```bash
jayjs ui add modal --dry-run
```

**Resultado:**
- ✅ Mostra árvore de dependências
- ✅ Mostra estatísticas
- ℹ️ NÃO baixa nenhum arquivo

### 5. Componentes Apenas

```bash
jayjs ui add modal --components-only
```

**Resultado:**
- ✅ Instala apenas componentes
- ❌ Pula handlers
- ❌ Pula utilitários
- ❌ Não avisa sobre npm

### 6. Componente Já Instalado

```bash
jayjs ui add button  # primeira vez
jayjs ui add button  # segunda vez
```

**Resultado:**
- ℹ️ Detecta que `button` já existe
- ℹ️ Pula instalação
- ✅ Não sobrescreve arquivos

## 🎯 Ordenação Topológica

O sistema garante que dependências sejam instaladas antes dos componentes que as utilizam:

**Exemplo com card:**
```
Ordem de instalação:
1. card-title       (dependência)
2. card-body        (dependência)
3. card-actions     (dependência)
4. card-description (dependência)
5. card-figure      (dependência)
6. card             (componente principal)
```

## 📊 Estatísticas

A função `getResolutionStats()` retorna:

```typescript
{
  totalComponents: number;
  totalHandlers: number;
  totalUtils: number;
  totalNpm: number;
  promptHandlers: number;  // Handlers com prompt opcional
}
```

## 🔍 Validação

### Erros Detectados

1. **Componente inexistente:**
   ```
   Componente "xyz" não encontrado no manifesto
   ```

2. **Dependência circular:**
   - Detectado pelo manifesto (validação prévia)

3. **Componente órfão:**
   - Sub-componente sem parent (validação prévia)

## 🚀 Fluxo de Execução

```
1. Usuário: jayjs ui add modal
   ↓
2. Resolver dependências
   ↓
3. Validar componentes existem
   ↓
4. Construir árvore de dependências
   ↓
5. Ordenar topologicamente
   ↓
6. Mostrar árvore e estatísticas
   ↓
7. Download de componentes (ordem correta)
   ↓
8. Download de handlers
   ↓
9. Download de utilitários
   ↓
10. Mostrar resumo final
    ↓
11. Avisar sobre dependências npm
```

## 📁 Estrutura de Diretórios Criada

```
projeto/
├── src/
│   ├── components/
│   │   └── ui/
│   │       ├── modal/
│   │       ├── modal-box/
│   │       └── modal-backdrop/
│   ├── handlers/
│   │   └── handle-modal.ts
│   └── lib/
│       └── cn.ts
```

## 🧩 Integração com Manifesto

O sistema utiliza o manifesto criado na Tarefa 3:

```typescript
import { componentRegistry } from '../manifests/components';

// Registry com 71 componentes
// 42 primários + 29 sub-componentes
// 3 handlers auxiliares
```

## 🔄 Próximas Melhorias

- [ ] Prompt interativo para handlers opcionais (com inquirer)
- [ ] Auto-instalação de pacotes npm
- [ ] Verificação de versões (atualizações)
- [ ] Rollback automático em caso de falha
- [ ] Suporte a templates customizados
- [ ] Cache de downloads
- [ ] Modo offline

## 📝 Exemplos de Uso

### Caso 1: Instalação Básica

```bash
jayjs ui add button
```

### Caso 2: Instalação com Handlers

```bash
jayjs ui add modal
# Instalará modal + modal-box + modal-backdrop + handle-modal + cn
```

### Caso 3: Preview (Dry-Run)

```bash
jayjs ui add card --dry-run
# Mostra o que seria instalado sem instalar
```

### Caso 4: Múltiplos Componentes

```bash
jayjs ui add button modal card toast
# Resolve todas as dependências automaticamente
```

### Caso 5: Apenas Componentes

```bash
jayjs ui add modal --components-only
# Pula handlers e utilitários
```

## 🎓 Lições Aprendidas

1. **Ordenação topológica** é essencial para evitar erros de dependência
2. **Prevenção de duplicatas** melhora performance e evita conflitos
3. **Logging detalhado** melhora UX significativamente
4. **Dry-run** é crucial para confiança do usuário
5. **Validação prévia** evita downloads parciais com falha

## 🔗 Referências

- [Manifesto de Componentes](../manifests/README.md)
- [Padrão ShadCN](../../../../jayjs-docs/audit/DEPENDENCY_PATTERNS_RESEARCH.md)
- [Auditoria de Componentes](../../../../jayjs-docs/audit/UI_COMPONENTS_AUDIT.md)
