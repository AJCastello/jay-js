/**
 * Opções de configuração do devtools
 */
export interface JayJsDevtoolsOptions {
	/** Ativar/desativar devtools (default: NODE_ENV === 'development') */
	enabled?: boolean;

	// === Inspector ===
	/** Ativar click-to-source inspector */
	inspector?: boolean;
	/** Editor para abrir arquivos */
	editor?: "vscode" | "code" | "cursor" | "webstorm" | "atom";
	/** Combinação de teclas para ativar */
	activationKey?: "click" | "shift+click" | "ctrl+click" | "alt+click";
	/** Estilos do overlay */
	overlayStyles?: OverlayStyles;

	// === State Panel ===
	/** Ativar painel de states */
	statePanel?: boolean;

	// === Query Panel (futuro) ===
	/** Ativar painel de queries */
	queryPanel?: boolean;

	// === Router Panel (futuro) ===
	/** Ativar painel de rotas */
	routerPanel?: boolean;

	// === File patterns ===
	/** Padrões de inclusão */
	include?: string[];
	/** Padrões de exclusão */
	exclude?: string[];
}

export interface OverlayStyles {
	backgroundColor?: string;
	borderColor?: string;
	borderWidth?: string;
	borderStyle?: string;
	opacity?: number;
}

export interface ComponentMetadata {
	component: string;
	file: string;
	line: number;
	column: number;
	jsxElement?: boolean;
	sourceLocation?: {
		start: number;
		end: number;
	};
}

export interface PanelConfig {
	id: string;
	name: string;
	icon?: string;
	enabled: boolean;
}

/** Configuração resolvida (com defaults aplicados) */
export type ResolvedDevtoolsOptions = Required<JayJsDevtoolsOptions>;
