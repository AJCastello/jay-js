# Auditoria Completa dos Componentes @jay-js/ui

**Data da Auditoria:** 26 de Janeiro de 2026
**Versão do Pacote:** @jay-js/ui
**Total de Componentes:** 71 componentes

---

## 📋 Sumário Executivo

Esta auditoria documenta todos os componentes visuais disponíveis no pacote `@jay-js/ui`, suas dependências internas, handlers auxiliares e utilitários compartilhados. O objetivo é fornecer informação completa para implementar um sistema de instalação automática de dependências na CLI.

### Estatísticas Gerais

- **Componentes Principais:** 42 componentes
- **Componentes de Composição (Sub-componentes):** 29 componentes
- **Handlers Auxiliares:** 3 handlers
- **Utilitários Compartilhados:** 1 utilitário (cn.ts)

---

## 🗂️ Categorização de Componentes

### Componentes Simples (Standalone)

Componentes que não possuem sub-componentes e funcionam de forma independente:

1. **Alert** - Componente de alerta/notificação
2. **Avatar** - Exibição de avatar de usuário
3. **Badge** - Marcador/etiqueta
4. **Breadcrumbs** - Navegação hierárquica
5. **Button** - Botão de ação
6. **Checkbox** - Caixa de seleção
7. **Date Picker** - Seletor de data
8. **Date Range Picker** - Seletor de intervalo de datas
9. **Divider** - Separador visual
10. **File Input** - Campo de upload de arquivo
11. **Footer** - Rodapé
12. **Join** - Agrupamento de elementos
13. **Kbd** - Exibição de teclas de atalho
14. **Link** - Link/hiperlink
15. **Loading** - Indicador de carregamento
16. **Progress** - Barra de progresso
17. **Radial Progress** - Progresso circular
18. **Radio** - Botão de opção
19. **Range** - Controle deslizante
20. **Rating** - Avaliação por estrelas
21. **Resizable Splitter** - Divisor redimensionável
22. **Select** - Seletor dropdown
23. **Stack** - Empilhamento de elementos
24. **Text Area** - Área de texto
25. **Text Input** - Campo de entrada de texto
26. **Toggle** - Interruptor on/off
27. **Tooltip** - Dica de contexto

---

## 🔗 Componentes Compostos (Com Dependências Internas)

### 1. Card (Cartão)

**Componente Principal:** `Card`

**Sub-componentes:**
- `CardTitle` - Título do cartão
- `CardBody` - Corpo do cartão
- `CardActions` - Ações/botões do cartão
- `CardDescription` - Descrição do cartão
- `CardFigure` - Imagem/figura do cartão

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Card>
  <CardFigure>{...}</CardFigure>
  <CardBody>
    <CardTitle>Título</CardTitle>
    <CardDescription>Descrição</CardDescription>
    <CardActions>
      <Button>Ação</Button>
    </CardActions>
  </CardBody>
</Card>
```

---

### 2. Modal (Diálogo Modal)

**Componente Principal:** `Modal`

**Sub-componentes:**
- `ModalBox` - Container do conteúdo do modal
- `ModalAction` - Área de ações do modal
- `ModalBackdrop` - Fundo escurecido do modal

**Handler Auxiliar:** `handle-modal.ts`

**Dependências:**
- Utilitário: `cn.ts`
- Handler: `handleModal()`

**Funcionalidades do Handler:**
- `open()` - Abre o modal
- `close()` - Fecha o modal
- `toggle()` - Alterna entre aberto/fechado
- Callbacks: `onOpen`, `onClose`

**Uso Típico:**
```tsx
<Modal id="my-modal">
  <ModalBox>
    <h3>Título</h3>
    <p>Conteúdo</p>
    <ModalAction>
      <Button>Fechar</Button>
    </ModalAction>
  </ModalBox>
  <ModalBackdrop />
</Modal>
```

---

### 3. Drawer (Gaveta Lateral)

**Componente Principal:** `Drawer`

**Sub-componentes:**
- `DrawerContent` - Conteúdo da gaveta (possui lógica de posicionamento)
- `DrawerOverlay` - Sobreposição de fundo

**Handler Auxiliar:** `handle-drawer.ts`

**Dependências:**
- Utilitário: `cn.ts`
- Handler: `handleDrawer()`

**Funcionalidades do Handler:**
- `open()` - Abre a gaveta
- `close()` - Fecha a gaveta
- `toggle()` - Alterna entre aberto/fechado
- Callbacks: `onOpen`, `onClose`
- Suporta posições: `left`, `right`, `top`, `bottom`

**Uso Típico:**
```tsx
<Drawer id="my-drawer" position="left">
  <DrawerContent position="left">
    {/* Conteúdo da gaveta */}
  </DrawerContent>
  <DrawerOverlay />
</Drawer>
```

---

### 4. Dropdown (Menu Suspenso)

**Componente Principal:** `Dropdown`

**Sub-componentes:**
- `DropdownContent` - Conteúdo do dropdown
- `DropdownLabel` - Rótulo do dropdown

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Dropdown>
  <DropdownLabel>Abrir Menu</DropdownLabel>
  <DropdownContent>
    {/* Itens do menu */}
  </DropdownContent>
</Dropdown>
```

---

### 5. Collapse (Acordeão)

**Componente Principal:** `Collapse`

**Sub-componentes:**
- `CollapseTitle` - Título clicável
- `CollapseContent` - Conteúdo expansível

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Collapse>
  <CollapseTitle>Clique para expandir</CollapseTitle>
  <CollapseContent>
    {/* Conteúdo oculto */}
  </CollapseContent>
</Collapse>
```

---

### 6. Timeline (Linha do Tempo)

**Componente Principal:** `Timeline`

**Sub-componentes:**
- `TimelineItem` - Item individual da timeline
- `TimelineItems` - Container de múltiplos itens

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Timeline direction="vertical">
  <TimelineItem>Evento 1</TimelineItem>
  <TimelineItem>Evento 2</TimelineItem>
</Timeline>
```

---

### 7. Bottom Navigation (Navegação Inferior)

**Componente Principal:** `BottomNavigation`

**Sub-componentes:**
- `BottomNavigationItem` - Item de navegação

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<BottomNavigation>
  <BottomNavigationItem>Início</BottomNavigationItem>
  <BottomNavigationItem>Perfil</BottomNavigationItem>
</BottomNavigation>
```

---

### 8. Navbar (Barra de Navegação)

**Componente Principal:** `Navbar`

**Sub-componentes:**
- `NavbarComponent` - Componente interno da navbar

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Navbar>
  <NavbarComponent>{/* Logo */}</NavbarComponent>
  <NavbarComponent>{/* Menu */}</NavbarComponent>
</Navbar>
```

---

### 9. Steps (Passos/Etapas)

**Componente Principal:** `Steps`

**Sub-componentes:**
- `StepItem` - Item individual de etapa

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Steps orientation="steps-horizontal">
  <StepItem>Etapa 1</StepItem>
  <StepItem>Etapa 2</StepItem>
  <StepItem>Etapa 3</StepItem>
</Steps>
```

---

### 10. Tabs (Abas)

**Componente Principal:** `Tabs`

**Sub-componentes:**
- `TabItem` - Item de aba individual

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Tabs variant="tabs-boxed">
  <TabItem>Aba 1</TabItem>
  <TabItem>Aba 2</TabItem>
</Tabs>
```

---

### 11. Swap (Troca de Conteúdo)

**Componente Principal:** `Swap`

**Sub-componentes:**
- `SwapItem` - Item que será alternado

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Swap effect="swap-rotate">
  <SwapItem>Estado 1</SwapItem>
  <SwapItem>Estado 2</SwapItem>
</Swap>
```

---

### 12. Diff (Comparação de Conteúdo)

**Componente Principal:** `Diff`

**Sub-componentes:**
- `DiffItem` - Item de comparação
- `DiffResizer` - Controle de redimensionamento

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Diff>
  <DiffItem>Versão Original</DiffItem>
  <DiffResizer />
  <DiffItem>Versão Modificada</DiffItem>
</Diff>
```

---

### 13. Indicator (Indicador)

**Componente Principal:** `Indicator`

**Sub-componentes:**
- `IndicatorItem` - Item com indicador

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Indicator>
  <IndicatorItem>Badge/Notificação</IndicatorItem>
  <Avatar>{/* Conteúdo */}</Avatar>
</Indicator>
```

---

### 14. Menu (Menu de Navegação)

**Componente Principal:** `Menu`

**Sub-componentes:**
- `MenuItem` - Item do menu
- `MenuTitle` - Título de seção do menu

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Menu>
  <MenuTitle>Seção 1</MenuTitle>
  <MenuItem>Item 1</MenuItem>
  <MenuItem>Item 2</MenuItem>
</Menu>
```

---

### 15. Chat (Interface de Chat)

**Componente Principal:** `Chat`

**Sub-componentes:**
- `ChatComponent` - Componente interno de mensagem

**Dependências:**
- Utilitário: `cn.ts`

**Uso Típico:**
```tsx
<Chat position="chat-start">
  <ChatComponent>
    <Avatar />
    <div>Mensagem</div>
  </ChatComponent>
</Chat>
```

---

### 16. Toast (Notificação Temporária)

**Componente Principal:** `Toast`

**Sub-componentes:**
- `ToastContainer` - Container para múltiplos toasts

**Handler Auxiliar:** `handle-toast.ts`

**Dependências:**
- Utilitário: `cn.ts`
- Handler: `handleToast()`

**Funcionalidades do Handler:**
- Criação dinâmica de notificações
- Controle de duração
- Posicionamento configurável (vertical/horizontal)
- Gerenciamento automático de múltiplos toasts

**Uso Típico:**
```tsx
// Container
<ToastContainer id="toast-container" />

// Uso do handler
const toast = handleToast({ toastId: 'toast-container' });
toast({
  duration: 5000,
  vertical: 'toast-top',
  horizontal: 'toast-end',
  children: <Alert>Mensagem</Alert>
});
```

---

## 🔧 Handlers Auxiliares

### 1. handle-modal.ts

**Função:** `handleModal({ modalId, onClose, onOpen })`

**Retorna:** `{ open, close, toggle }`

**Descrição:** Controla programaticamente um componente Modal através de seu ID.

**Dependências do Componente:** Modal

---

### 2. handle-drawer.ts

**Função:** `handleDrawer({ drawerId, onClose, onOpen })`

**Retorna:** `{ open, close, toggle }`

**Descrição:** Controla programaticamente um componente Drawer através de seu ID. Gerencia transições de abertura/fechamento e callbacks.

**Dependências do Componente:** Drawer

---

### 3. handle-toast.ts

**Função:** `handleToast({ toastId })`

**Retorna:** Função para criar toasts `(props: TToast) => void`

**Descrição:** Cria e gerencia notificações toast de forma programática. Controla duração, posicionamento e remoção automática.

**Dependências do Componente:** Toast, ToastContainer

---

## 🛠️ Utilitários Compartilhados

### cn.ts (Class Names Merger)

**Localização:** `/packages/ui/src/utils/cn.ts`

**Função:** `cn(...inputs: ClassValue[]): string`

**Descrição:** Utilitário para merge inteligente de classes CSS usando `clsx` e `tailwind-merge`.

**Dependências Externas:**
- `clsx` - Biblioteca para construção condicional de classes
- `tailwind-merge` - Biblioteca para merge de classes Tailwind CSS

**Uso:** Utilizado por **TODOS** os 71 componentes do pacote para gerenciar classes CSS de forma eficiente.

**Importância:** Este utilitário é **OBRIGATÓRIO** para o funcionamento de qualquer componente do @jay-js/ui.

---

## 📊 Matriz de Dependências

### Componentes → Sub-componentes

| Componente Principal | Sub-componentes Obrigatórios | Handler Auxiliar |
|---------------------|------------------------------|------------------|
| Card | CardTitle, CardBody, CardActions, CardDescription, CardFigure | - |
| Modal | ModalBox, ModalAction, ModalBackdrop | handle-modal.ts |
| Drawer | DrawerContent, DrawerOverlay | handle-drawer.ts |
| Dropdown | DropdownContent, DropdownLabel | - |
| Collapse | CollapseTitle, CollapseContent | - |
| Timeline | TimelineItem, TimelineItems | - |
| BottomNavigation | BottomNavigationItem | - |
| Navbar | NavbarComponent | - |
| Steps | StepItem | - |
| Tabs | TabItem | - |
| Swap | SwapItem | - |
| Diff | DiffItem, DiffResizer | - |
| Indicator | IndicatorItem | - |
| Menu | MenuItem, MenuTitle | - |
| Chat | ChatComponent | - |
| Toast | ToastContainer | handle-toast.ts |

---

## 📦 Sistema de Instalação Automática - Requisitos

Com base nesta auditoria, o sistema de instalação de componentes via CLI deve:

### 1. Detectar Dependências Internas

Quando um componente composto for instalado, automaticamente instalar seus sub-componentes:

**Exemplo:**
```bash
jay add card
# Deve instalar: Card, CardTitle, CardBody, CardActions, CardDescription, CardFigure
```

### 2. Instalar Handlers Auxiliares

Para componentes que possuem handlers, perguntar ao usuário se deseja instalar:

**Exemplo:**
```bash
jay add modal
# Pergunta: Deseja instalar o handler auxiliar handle-modal? (S/n)
# Se sim, instala: Modal, ModalBox, ModalAction, ModalBackdrop, handle-modal.ts
```

### 3. Garantir Utilitários Base

**SEMPRE** garantir que `cn.ts` está presente antes de instalar qualquer componente:

```bash
# Antes de qualquer instalação, verificar:
if (!exists('src/utils/cn.ts')) {
  install('cn.ts');
}
```

### 4. Resolver Dependências Externas

Os componentes dependem de bibliotecas externas que devem estar em `package.json`:

```json
{
  "dependencies": {
    "clsx": "^2.x.x",
    "tailwind-merge": "^2.x.x"
  }
}
```

---

## 🎯 Recomendações de Implementação

### Estrutura de Metadados

Criar arquivo de metadados JSON para cada componente:

```json
{
  "name": "Card",
  "type": "composite",
  "dependencies": {
    "components": ["CardTitle", "CardBody", "CardActions", "CardDescription", "CardFigure"],
    "handlers": [],
    "utils": ["cn"]
  },
  "externalDependencies": ["clsx", "tailwind-merge"]
}
```

### Ordem de Instalação

1. Verificar e instalar `cn.ts`
2. Verificar e instalar dependências do npm (`clsx`, `tailwind-merge`)
3. Instalar sub-componentes
4. Instalar componente principal
5. Opcionalmente instalar handlers auxiliares

### Validação Pós-Instalação

- Verificar imports corretos
- Validar estrutura de arquivos
- Confirmar presença de types (*.types.ts)
- Testar compilação TypeScript

---

## 📝 Lista Completa de Componentes (Ordem Alfabética)

1. Alert
2. Avatar
3. Badge
4. BottomNavigation
5. BottomNavigationItem
6. Breadcrumbs
7. Button
8. Card
9. CardActions
10. CardBody
11. CardDescription
12. CardFigure
13. CardTitle
14. Chat
15. ChatComponent
16. Checkbox
17. Collapse
18. CollapseContent
19. CollapseTitle
20. DatePicker
21. DateRangePicker
22. Diff
23. DiffItem
24. DiffResizer
25. Divider
26. Drawer
27. DrawerContent
28. DrawerOverlay
29. Dropdown
30. DropdownContent
31. DropdownLabel
32. FileInput
33. Footer
34. Indicator
35. IndicatorItem
36. Join
37. Kbd
38. Link
39. Loading
40. Menu
41. MenuItem
42. MenuTitle
43. Modal
44. ModalAction
45. ModalBackdrop
46. ModalBox
47. Navbar
48. NavbarComponent
49. Progress
50. RadialProgress
51. Radio
52. Range
53. Rating
54. ResizableSplitter
55. Select
56. Stack
57. StepItem
58. Steps
59. Swap
60. SwapItem
61. TabItem
62. Tabs
63. TextArea
64. TextInput
65. Timeline
66. TimelineItem
67. TimelineItems
68. Toast
69. ToastContainer
70. Toggle
71. Tooltip

---

## ✅ Critérios de Aceitação - Status

- [x] Documento Markdown criado com lista completa de todos os componentes
- [x] Mapeamento claro de dependências internas (componentes compostos)
- [x] Identificação de todos os handlers auxiliares e seus componentes associados
- [x] Documentação de utilitários compartilhados (cn.ts)
- [x] Estrutura organizada por categoria/tipo de componente
- [x] Informação suficiente para implementar sistema de instalação automática de dependências

---

## 🔍 Próximos Passos

1. **Criar metadados estruturados** para cada componente (JSON/YAML)
2. **Implementar sistema de resolução de dependências** na CLI
3. **Desenvolver lógica de instalação automática** de sub-componentes
4. **Criar prompts interativos** para instalação de handlers opcionais
5. **Implementar validação** de integridade pós-instalação

---

**Auditoria realizada por:** GitHub Copilot (Claude Sonnet 4.5)
**Repositório:** jay-js
**Branch:** audit-ui-cli
**Última atualização:** 26/01/2026
