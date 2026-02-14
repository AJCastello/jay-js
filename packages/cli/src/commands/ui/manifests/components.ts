import type { ComponentRegistry } from "./types.js";

/**
 * Jay.js UI Component Registry
 *
 * Complete manifest of all components available in @jay-js/ui
 * with dependency mapping for automatic installation via CLI.
 *
 * Version: 1.0.0
 * Last Updated: 2026-01-26
 *
 * Based on:
 * - Auditoria completa (71 componentes identificados)
 * - Padrão ShadCN (instalação automática de sub-componentes)
 * - Abordagem híbrida para handlers auxiliares
 */
export const componentRegistry: ComponentRegistry = {
	version: "1.0.0",
	lastUpdated: "2026-01-26T18:00:00.000Z",
	components: {
		// ===========================================
		// LAYOUT COMPONENTS
		// ===========================================

		card: {
			name: "card",
			description: "Cartão com suporte a imagens, títulos, corpo e ações",
			category: "layout",
			type: "primary",
			dependencies: {
				components: ["card-title", "card-body", "card-actions", "card-description", "card-figure"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "card/card.tsx",
				types: "card/card.types.ts",
				index: "card/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/card",
		},

		"card-title": {
			name: "card-title",
			description: "Título do cartão",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "card-title/card-title.tsx",
				types: "card-title/card-title.types.ts",
				index: "card-title/index.ts",
			},
			version: "1.0.0",
		},

		"card-body": {
			name: "card-body",
			description: "Corpo do cartão",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "card-body/card-body.tsx",
				types: "card-body/card-body.types.ts",
				index: "card-body/index.ts",
			},
			version: "1.0.0",
		},

		"card-actions": {
			name: "card-actions",
			description: "Área de ações/botões do cartão",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "card-actions/card-actions.tsx",
				types: "card-actions/card-actions.types.ts",
				index: "card-actions/index.ts",
			},
			version: "1.0.0",
		},

		"card-description": {
			name: "card-description",
			description: "Descrição do cartão",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "card-description/card-description.tsx",
				types: "card-description/card-description.types.ts",
				index: "card-description/index.ts",
			},
			version: "1.0.0",
		},

		"card-figure": {
			name: "card-figure",
			description: "Imagem/figura do cartão",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "card-figure/card-figure.tsx",
				types: "card-figure/card-figure.types.ts",
				index: "card-figure/index.ts",
			},
			version: "1.0.0",
		},

		modal: {
			name: "modal",
			description: "Diálogo modal com backdrop",
			category: "layout",
			type: "primary",
			dependencies: {
				components: ["modal-box", "modal-action", "modal-backdrop"],
				handlers: [
					{
						name: "handle-modal",
						description: "Controle programático do modal (open, close, toggle)",
						prompt: true,
					},
				],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "modal/modal.tsx",
				types: "modal/modal.types.ts",
				index: "modal/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/modal",
		},

		"modal-box": {
			name: "modal-box",
			description: "Container do conteúdo do modal",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "modal-box/modal-box.tsx",
				types: "modal-box/modal-box.types.ts",
				index: "modal-box/index.ts",
			},
			version: "1.0.0",
		},

		"modal-action": {
			name: "modal-action",
			description: "Área de ações do modal",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "modal-action/modal-action.tsx",
				types: "modal-action/modal-action.types.ts",
				index: "modal-action/index.ts",
			},
			version: "1.0.0",
		},

		"modal-backdrop": {
			name: "modal-backdrop",
			description: "Fundo escurecido do modal",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "modal-backdrop/modal-backdrop.tsx",
				types: "modal-backdrop/modal-backdrop.types.ts",
				index: "modal-backdrop/index.ts",
			},
			version: "1.0.0",
		},

		drawer: {
			name: "drawer",
			description: "Gaveta lateral deslizante",
			category: "layout",
			type: "primary",
			dependencies: {
				components: ["drawer-content", "drawer-overlay"],
				handlers: [
					{
						name: "handle-drawer",
						description: "Controle programático da gaveta (open, close, toggle)",
						prompt: true,
					},
				],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "drawer/drawer.tsx",
				types: "drawer/drawer.types.ts",
				index: "drawer/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/drawer",
		},

		"drawer-content": {
			name: "drawer-content",
			description: "Conteúdo da gaveta com posicionamento",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "drawer-content/drawer-content.tsx",
				types: "drawer-content/drawer-content.types.ts",
				index: "drawer-content/index.ts",
			},
			version: "1.0.0",
		},

		"drawer-overlay": {
			name: "drawer-overlay",
			description: "Sobreposição de fundo da gaveta",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "drawer-overlay/drawer-overlay.tsx",
				types: "drawer-overlay/drawer-overlay.types.ts",
				index: "drawer-overlay/index.ts",
			},
			version: "1.0.0",
		},

		navbar: {
			name: "navbar",
			description: "Barra de navegação principal",
			category: "layout",
			type: "primary",
			dependencies: {
				components: ["navbar-component"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "navbar/navbar.tsx",
				types: "navbar/navbar.types.ts",
				index: "navbar/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/navbar",
		},

		"navbar-component": {
			name: "navbar-component",
			description: "Componente interno da navbar",
			category: "layout",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "navbar-component/navbar-component.tsx",
				types: "navbar-component/navbar-component.types.ts",
				index: "navbar-component/index.ts",
			},
			version: "1.0.0",
		},

		footer: {
			name: "footer",
			description: "Rodapé da página",
			category: "layout",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "footer/footer.tsx",
				types: "footer/footer.types.ts",
				index: "footer/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// FORM COMPONENTS
		// ===========================================

		button: {
			name: "button",
			description: "Botão de ação",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "button/button.tsx",
				types: "button/button.types.ts",
				index: "button/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/button",
		},

		checkbox: {
			name: "checkbox",
			description: "Caixa de seleção",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "checkbox/checkbox.tsx",
				types: "checkbox/checkbox.types.ts",
				index: "checkbox/index.ts",
			},
			version: "1.0.0",
		},

		radio: {
			name: "radio",
			description: "Botão de opção",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "radio/radio.tsx",
				types: "radio/radio.types.ts",
				index: "radio/index.ts",
			},
			version: "1.0.0",
		},

		toggle: {
			name: "toggle",
			description: "Interruptor on/off",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "toggle/toggle.tsx",
				types: "toggle/toggle.types.ts",
				index: "toggle/index.ts",
			},
			version: "1.0.0",
		},

		"text-input": {
			name: "text-input",
			description: "Campo de entrada de texto",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "text-input/text-input.tsx",
				types: "text-input/text-input.types.ts",
				index: "text-input/index.ts",
			},
			version: "1.0.0",
		},

		"text-area": {
			name: "text-area",
			description: "Área de texto multilinha",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "text-area/text-area.tsx",
				types: "text-area/text-area.types.ts",
				index: "text-area/index.ts",
			},
			version: "1.0.0",
		},

		select: {
			name: "select",
			description: "Seletor dropdown",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "select/select.tsx",
				types: "select/select.types.ts",
				index: "select/index.ts",
			},
			version: "1.0.0",
		},

		"file-input": {
			name: "file-input",
			description: "Campo de upload de arquivo",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "file-input/file-input.tsx",
				types: "file-input/file-input.types.ts",
				index: "file-input/index.ts",
			},
			version: "1.0.0",
		},

		"date-picker": {
			name: "date-picker",
			description: "Seletor de data",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "date-picker/date-picker.tsx",
				types: "date-picker/date-picker.types.ts",
				index: "date-picker/index.ts",
			},
			version: "1.0.0",
		},

		"date-range-picker": {
			name: "date-range-picker",
			description: "Seletor de intervalo de datas",
			category: "form",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "date-range-picker/date-range-picker.tsx",
				types: "date-range-picker/date-range-picker.types.ts",
				index: "date-range-picker/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// NAVIGATION COMPONENTS
		// ===========================================

		breadcrumbs: {
			name: "breadcrumbs",
			description: "Navegação hierárquica",
			category: "navigation",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "breadcrumbs/breadcrumbs.tsx",
				types: "breadcrumbs/breadcrumbs.types.ts",
				index: "breadcrumbs/index.ts",
			},
			version: "1.0.0",
		},

		tabs: {
			name: "tabs",
			description: "Abas de navegação",
			category: "navigation",
			type: "primary",
			dependencies: {
				components: ["tab-item"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "tabs/tabs.tsx",
				types: "tabs/tabs.types.ts",
				index: "tabs/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/tabs",
		},

		"tab-item": {
			name: "tab-item",
			description: "Item de aba individual",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "tab-item/tab-item.tsx",
				types: "tab-item/tab-item.types.ts",
				index: "tab-item/index.ts",
			},
			version: "1.0.0",
		},

		steps: {
			name: "steps",
			description: "Indicador de passos/etapas",
			category: "navigation",
			type: "primary",
			dependencies: {
				components: ["step-item"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "steps/steps.tsx",
				types: "steps/steps.types.ts",
				index: "steps/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/steps",
		},

		"step-item": {
			name: "step-item",
			description: "Item de etapa individual",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "step-item/step-item.tsx",
				types: "step-item/step-item.types.ts",
				index: "step-item/index.ts",
			},
			version: "1.0.0",
		},

		"bottom-navigation": {
			name: "bottom-navigation",
			description: "Navegação inferior",
			category: "navigation",
			type: "primary",
			dependencies: {
				components: ["bottom-navigation-item"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "bottom-navigation/bottom-navigation.tsx",
				types: "bottom-navigation/bottom-navigation.types.ts",
				index: "bottom-navigation/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/bottom-navigation",
		},

		"bottom-navigation-item": {
			name: "bottom-navigation-item",
			description: "Item de navegação inferior",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "bottom-navigation-item/bottom-navigation-item.tsx",
				types: "bottom-navigation-item/bottom-navigation-item.types.ts",
				index: "bottom-navigation-item/index.ts",
			},
			version: "1.0.0",
		},

		menu: {
			name: "menu",
			description: "Menu de navegação",
			category: "navigation",
			type: "primary",
			dependencies: {
				components: ["menu-item", "menu-title"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "menu/menu.tsx",
				types: "menu/menu.types.ts",
				index: "menu/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/menu",
		},

		"menu-item": {
			name: "menu-item",
			description: "Item do menu",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "menu-item/menu-item.tsx",
				types: "menu-item/menu-item.types.ts",
				index: "menu-item/index.ts",
			},
			version: "1.0.0",
		},

		"menu-title": {
			name: "menu-title",
			description: "Título de seção do menu",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "menu-title/menu-title.tsx",
				types: "menu-title/menu-title.types.ts",
				index: "menu-title/index.ts",
			},
			version: "1.0.0",
		},

		dropdown: {
			name: "dropdown",
			description: "Menu suspenso",
			category: "navigation",
			type: "primary",
			dependencies: {
				components: ["dropdown-content", "dropdown-label"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "dropdown/dropdown.tsx",
				types: "dropdown/dropdown.types.ts",
				index: "dropdown/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/dropdown",
		},

		"dropdown-content": {
			name: "dropdown-content",
			description: "Conteúdo do dropdown",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "dropdown-content/dropdown-content.tsx",
				types: "dropdown-content/dropdown-content.types.ts",
				index: "dropdown-content/index.ts",
			},
			version: "1.0.0",
		},

		"dropdown-label": {
			name: "dropdown-label",
			description: "Rótulo do dropdown",
			category: "navigation",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "dropdown-label/dropdown-label.tsx",
				types: "dropdown-label/dropdown-label.types.ts",
				index: "dropdown-label/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// FEEDBACK COMPONENTS
		// ===========================================

		alert: {
			name: "alert",
			description: "Componente de alerta/notificação",
			category: "feedback",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "alert/alert.tsx",
				types: "alert/alert.types.ts",
				index: "alert/index.ts",
			},
			version: "1.0.0",
		},

		toast: {
			name: "toast",
			description: "Sistema de notificações com suporte a promises, swipe-to-dismiss e rich features",
			category: "feedback",
			type: "primary",
			dependencies: {
				components: ["toast-container"],
				handlers: [
					{
						name: "handle-toast",
						description: "API principal para criação de toasts (toast.success, toast.error, toast.promise, etc)",
						prompt: true,
					},
				],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge", "@jay-js/system"],
			},
			files: {
				component: "toast/toast.tsx",
				types: "toast/toast.types.ts",
				index: "toast/index.ts",
				auxiliary: ["toast/toast-icons.tsx", "toast/toast-item.tsx", "toast/toast-gestures.ts", "toast/toast.css"],
			},
			version: "2.0.0",
			docs: "https://jay-js.dev/docs/components/toast",
		},

		"toast-container": {
			name: "toast-container",
			description: "Container para renderização de toasts com estado global reativo",
			category: "feedback",
			type: "sub",
			dependencies: {
				components: ["toast"],
				npm: ["@jay-js/system"],
			},
			files: {
				component: "toast-container/toast-container.tsx",
				types: "toast-container/toast-container.types.ts",
				index: "toast-container/index.ts",
			},
			version: "2.0.0",
		},

		loading: {
			name: "loading",
			description: "Indicador de carregamento",
			category: "feedback",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "loading/loading.tsx",
				types: "loading/loading.types.ts",
				index: "loading/index.ts",
			},
			version: "1.0.0",
		},

		progress: {
			name: "progress",
			description: "Barra de progresso",
			category: "feedback",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "progress/progress.tsx",
				types: "progress/progress.types.ts",
				index: "progress/index.ts",
			},
			version: "1.0.0",
		},

		"radial-progress": {
			name: "radial-progress",
			description: "Progresso circular",
			category: "feedback",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "radial-progress/radial-progress.tsx",
				types: "radial-progress/radial-progress.types.ts",
				index: "radial-progress/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// DISPLAY COMPONENTS
		// ===========================================

		avatar: {
			name: "avatar",
			description: "Exibição de avatar de usuário",
			category: "display",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "avatar/avatar.tsx",
				types: "avatar/avatar.types.ts",
				index: "avatar/index.ts",
			},
			version: "1.0.0",
		},

		badge: {
			name: "badge",
			description: "Marcador/etiqueta",
			category: "display",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "badge/badge.tsx",
				types: "badge/badge.types.ts",
				index: "badge/index.ts",
			},
			version: "1.0.0",
		},

		divider: {
			name: "divider",
			description: "Separador visual",
			category: "display",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "divider/divider.tsx",
				types: "divider/divider.types.ts",
				index: "divider/index.ts",
			},
			version: "1.0.0",
		},

		kbd: {
			name: "kbd",
			description: "Exibição de teclas de atalho",
			category: "display",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "kbd/kbd.tsx",
				types: "kbd/kbd.types.ts",
				index: "kbd/index.ts",
			},
			version: "1.0.0",
		},

		tooltip: {
			name: "tooltip",
			description: "Dica de contexto",
			category: "display",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "tooltip/tooltip.tsx",
				types: "tooltip/tooltip.types.ts",
				index: "tooltip/index.ts",
			},
			version: "1.0.0",
		},

		indicator: {
			name: "indicator",
			description: "Indicador visual",
			category: "display",
			type: "primary",
			dependencies: {
				components: ["indicator-item"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "indicator/indicator.tsx",
				types: "indicator/indicator.types.ts",
				index: "indicator/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/indicator",
		},

		"indicator-item": {
			name: "indicator-item",
			description: "Item com indicador",
			category: "display",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "indicator-item/indicator-item.tsx",
				types: "indicator-item/indicator-item.types.ts",
				index: "indicator-item/index.ts",
			},
			version: "1.0.0",
		},

		link: {
			name: "link",
			description: "Link/hiperlink",
			category: "display",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "link/link.tsx",
				types: "link/link.types.ts",
				index: "link/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// DATA COMPONENTS
		// ===========================================

		timeline: {
			name: "timeline",
			description: "Linha do tempo",
			category: "data",
			type: "primary",
			dependencies: {
				components: ["timeline-item", "timeline-items"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "timeline/timeline.tsx",
				types: "timeline/timeline.types.ts",
				index: "timeline/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/timeline",
		},

		"timeline-item": {
			name: "timeline-item",
			description: "Item individual da timeline",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "timeline-item/timeline-item.tsx",
				types: "timeline-item/timeline-item.types.ts",
				index: "timeline-item/index.ts",
			},
			version: "1.0.0",
		},

		"timeline-items": {
			name: "timeline-items",
			description: "Container de múltiplos itens da timeline",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "timeline-items/timeline-items.tsx",
				types: "timeline-items/timeline-items.types.ts",
				index: "timeline-items/index.ts",
			},
			version: "1.0.0",
		},

		diff: {
			name: "diff",
			description: "Comparação de conteúdo",
			category: "data",
			type: "primary",
			dependencies: {
				components: ["diff-item", "diff-resizer"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "diff/diff.tsx",
				types: "diff/diff.types.ts",
				index: "diff/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/diff",
		},

		"diff-item": {
			name: "diff-item",
			description: "Item de comparação",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "diff-item/diff-item.tsx",
				types: "diff-item/diff-item.types.ts",
				index: "diff-item/index.ts",
			},
			version: "1.0.0",
		},

		"diff-resizer": {
			name: "diff-resizer",
			description: "Controle de redimensionamento do diff",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "diff-resizer/diff-resizer.tsx",
				types: "diff-resizer/diff-resizer.types.ts",
				index: "diff-resizer/index.ts",
			},
			version: "1.0.0",
		},

		chat: {
			name: "chat",
			description: "Interface de chat",
			category: "data",
			type: "primary",
			dependencies: {
				components: ["chat-component"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "chat/chat.tsx",
				types: "chat/chat.types.ts",
				index: "chat/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/chat",
		},

		"chat-component": {
			name: "chat-component",
			description: "Componente interno de mensagem de chat",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "chat-component/chat-component.tsx",
				types: "chat-component/chat-component.types.ts",
				index: "chat-component/index.ts",
			},
			version: "1.0.0",
		},

		collapse: {
			name: "collapse",
			description: "Acordeão/conteúdo expansível",
			category: "data",
			type: "primary",
			dependencies: {
				components: ["collapse-title", "collapse-content"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "collapse/collapse.tsx",
				types: "collapse/collapse.types.ts",
				index: "collapse/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/collapse",
		},

		"collapse-title": {
			name: "collapse-title",
			description: "Título clicável do collapse",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "collapse-title/collapse-title.tsx",
				types: "collapse-title/collapse-title.types.ts",
				index: "collapse-title/index.ts",
			},
			version: "1.0.0",
		},

		"collapse-content": {
			name: "collapse-content",
			description: "Conteúdo expansível do collapse",
			category: "data",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "collapse-content/collapse-content.tsx",
				types: "collapse-content/collapse-content.types.ts",
				index: "collapse-content/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// INTERACTIVE COMPONENTS
		// ===========================================

		swap: {
			name: "swap",
			description: "Troca de conteúdo",
			category: "interactive",
			type: "primary",
			dependencies: {
				components: ["swap-item"],
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "swap/swap.tsx",
				types: "swap/swap.types.ts",
				index: "swap/index.ts",
			},
			version: "1.0.0",
			docs: "https://jay-js.dev/docs/components/swap",
		},

		"swap-item": {
			name: "swap-item",
			description: "Item que será alternado",
			category: "interactive",
			type: "sub",
			dependencies: {
				utils: ["cn"],
			},
			files: {
				component: "swap-item/swap-item.tsx",
				types: "swap-item/swap-item.types.ts",
				index: "swap-item/index.ts",
			},
			version: "1.0.0",
		},

		rating: {
			name: "rating",
			description: "Avaliação por estrelas",
			category: "interactive",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "rating/rating.tsx",
				types: "rating/rating.types.ts",
				index: "rating/index.ts",
			},
			version: "1.0.0",
		},

		range: {
			name: "range",
			description: "Controle deslizante",
			category: "interactive",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "range/range.tsx",
				types: "range/range.types.ts",
				index: "range/index.ts",
			},
			version: "1.0.0",
		},

		"resizable-splitter": {
			name: "resizable-splitter",
			description: "Divisor redimensionável",
			category: "interactive",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "resizable-splitter/resizable-splitter.tsx",
				types: "resizable-splitter/resizable-splitter.types.ts",
				index: "resizable-splitter/index.ts",
			},
			version: "1.0.0",
		},

		// ===========================================
		// COMPOSITION COMPONENTS
		// ===========================================

		join: {
			name: "join",
			description: "Agrupamento de elementos",
			category: "composition",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "join/join.tsx",
				types: "join/join.types.ts",
				index: "join/index.ts",
			},
			version: "1.0.0",
		},

		stack: {
			name: "stack",
			description: "Empilhamento de elementos",
			category: "composition",
			type: "primary",
			dependencies: {
				utils: ["cn"],
				npm: ["clsx", "tailwind-merge"],
			},
			files: {
				component: "stack/stack.tsx",
				types: "stack/stack.types.ts",
				index: "stack/index.ts",
			},
			version: "1.0.0",
		},
	},
};
