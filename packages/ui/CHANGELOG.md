# Changelog

## Unreleased

### Breaking Changes — Toast System (Sonner-like rewrite)

- **BREAKING**: `handleToast()` removed — use `toast` function directly (`import { toast } from "@jay-js/ui"`).
- **BREAKING**: `createToastHelpers()` removed — use `toast.success()`, `toast.error()`, etc.
- **BREAKING**: `TToastControls`, `TToastItem`, `THandleToastConfig` types removed.
- **BREAKING**: `ToastContainer` props changed — `vertical`/`horizontal` replaced by `position` (e.g. `"bottom-right"`).
- **BREAKING**: `theme` and `pauseWhenPageIsHidden` props removed from `ToastContainer`.
- **BREAKING**: Per-toast `position` removed from `ToastT` — position is set on `ToastContainer` only.
- **BREAKING**: `expandedState` and `heightsState` no longer exported — internal to renderer.
- **BREAKING**: Internal modules (`toast-gestures`, `toast-icons`, `toast-item`) no longer re-exported from `toast/index.ts`.

### Added

- Sonner-like API: `toast()`, `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`, `toast.loading()`, `toast.promise()`, `toast.custom()`, `toast.dismiss()`.
- `expand` prop on `ToastContainer` — toasts stack collapsed by default, expand on hover.
- `offset` prop on `ToastContainer` — configurable distance from viewport edge via `--toast-offset` CSS variable.
- `richColors` prop on `ToastContainer` for semantic color styling.
- `visibleToasts` prop on `ToastContainer` to limit how many toasts are visible.
- `closeButton` prop on `ToastContainer` and per-toast.
- `action` and `cancel` button props on individual toasts.
- `classNames` prop with per-type overrides (`success`, `error`, `warning`, `info`, `loading`, `icon`, `toast`, `title`, etc.).
- `--toast-scale` CSS variable for stacked toast scaling effect.

### Fixed

- **Lifecycle leak**: Replaced broken `observeRemoval` MutationObserver hack with `onmount` return cleanup via JayJS custom element lifecycle.
- **Global subscription key collision**: Renderer now uses per-instance `toast-renderer-${instanceId}` subscription keys.
- **expand prop ignored**: `config.expand` now properly initializes local state; mouseenter/mouseleave toggles correctly.
- **Heights never triggered re-render**: Heights are now local to renderer; `updateHeights` calls `updatePositions()` directly.
- **classNames bug**: Fixed `getClassNameForType()` — previously always used `classNames.success` regardless of toast type.
- **pointer-events blocking hover**: Container uses `fit-content` width; individual toasts have `pointer-events: auto`.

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
