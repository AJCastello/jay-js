# Changelog

## Unreleased

### Changed

- **BREAKING**: `handleToast` agora retorna um controller `{ show, dismiss, update }` em vez de uma função emitter.
- `handleToast` aceita `maxVisible` para limitar toasts visíveis com fila automática (FIFO).
- `show()` retorna um `id` único para cada toast, permitindo `dismiss(id)` e `update(id, options)` programáticos.
- `dismiss()` sem argumento remove todos os toasts ativos e limpa a fila.
- `update(id, { children, duration })` substitui o conteúdo ou redefine o timer de um toast ativo.
- Tipos públicos exportados: `TToastItem`, `TToastControls`, `THandleToastConfig`.
- `Toast` component usa `MutationObserver` em vez de `ResizeObserver` para auto-remoção quando vazio (corrige memory leak).

### Changed

- Migração do componente `Button` para TSX, removendo dependência direta do pacote de elements (legado).
- `Button` não aceita mais `tag` customizável (sempre renderiza `<button>`).
- Migração dos componentes básicos de formulário para TSX: `Checkbox`, `Radio`, `Range`, `FileInput`, `Select`, `TextArea`, `TextInput`, `Toggle`.
- Componentes migrados não aceitam mais `tag` customizável (seguem o padrão do piloto).
- Ajustes de configuração no `@jay-js/ui` para suportar `.tsx` (TypeScript e Biome).
- Migração dos componentes de layout para TSX: `Card` (e subcomponentes), `Divider`, `Stack`.
- Migração dos componentes de feedback para TSX: `Alert`, `Badge`, `Indicator`, `Loading`, `Progress`, `Tooltip`, `Toast`, `ToastContainer`, `Modal` (e subcomponentes), `Drawer` (e subcomponentes).
- Remoção de dependências diretas do pacote de elements (legado) nos componentes de feedback migrados.
- Padronização de exports ESM em `Progress` e `Indicator`.
- Migração dos componentes de navegação para TSX: `Navbar`, `NavbarComponent`, `Menu`, `MenuItem`, `MenuTitle`, `Tabs`, `TabItem`, `Breadcrumbs`, `Link`, `Dropdown`, `DropdownContent`, `DropdownLabel`, `BottomNavigation`, `BottomNavigationItem`.
