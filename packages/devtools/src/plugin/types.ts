/**
 * Estilos para o overlay de inspeção de componentes
 */
export interface OverlayStyles {
	/** Cor de fundo do overlay (default: 'rgba(65, 184, 131, 0.2)') */
	backgroundColor?: string;
	/** Cor da borda do overlay (default: '#41b883') */
	borderColor?: string;
	/** Largura da borda (default: '2px') */
	borderWidth?: string;
	/** Estilo da borda (default: 'solid') */
	borderStyle?: string;
	/** Opacidade do overlay (default: 0.8) */
	opacity?: number;
}

/**
 * Opções de configuração do devtools
 */
export interface JayJsDevtoolsOptions {
	/** Ativar/desativar devtools (default: process.env.NODE_ENV === 'development') */
	enabled?: boolean;

	// === Inspector ===
	/** Ativar click-to-source inspector (default: true) */
	inspector?: boolean;
	/** Editor para abrir arquivos (default: 'code') */
	editor?: "vscode" | "code" | "code-insiders" | "cursor" | "webstorm" | "atom";
	/** Combinação de teclas para ativar inspeção (default: 'shift+click') */
	activationKey?: "click" | "shift+click" | "ctrl+click" | "alt+click";
	/** Estilos customizados do overlay */
	overlayStyles?: OverlayStyles;

	// === State Panel ===
	/** Ativar painel de monitoramento de states (default: true) */
	statePanel?: boolean;

	// === Query Panel (futuro) ===
	/** Ativar painel de queries (default: false) */
	queryPanel?: boolean;

	// === Router Panel (futuro) ===
	/** Ativar painel de rotas (default: false) */
	routerPanel?: boolean;

	// === File patterns ===
	/** Padrões de arquivos para incluir na transformação */
	include?: string[];
	/** Padrões de arquivos para excluir da transformação */
	exclude?: string[];
}

/**
 * Metadados de um componente para click-to-source
 */
export interface ComponentMetadata {
	/** Nome do componente */
	component: string;
	/** Caminho do arquivo */
	file: string;
	/** Linha no arquivo */
	line: number;
	/** Coluna no arquivo */
	column: number;
	/** Se é um elemento JSX */
	jsxElement?: boolean;
	/** Localização no código fonte */
	sourceLocation?: {
		start: number;
		end: number;
	};
}

/**
 * Configuração de um painel do devtools
 */
export interface PanelConfig {
	/** ID único do painel */
	id: string;
	/** Nome de exibição do painel */
	name: string;
	/** Ícone do painel (SVG ou nome de ícone) */
	icon?: string;
	/** Se o painel está habilitado */
	enabled: boolean;
}

/**
 * Opções padrão do devtools
 */
export const DEFAULT_DEVTOOLS_OPTIONS: Required<Omit<JayJsDevtoolsOptions, "overlayStyles">> & {
	overlayStyles: Required<OverlayStyles>;
} = {
	enabled: true,
	inspector: true,
	statePanel: true,
	queryPanel: false,
	routerPanel: false,
	editor: "code",
	activationKey: "shift+click",
	overlayStyles: {
		backgroundColor: "rgba(65, 184, 131, 0.2)",
		borderColor: "#41b883",
		borderWidth: "2px",
		borderStyle: "solid",
		opacity: 0.8,
	},
	include: ["src/**/*.{ts,tsx,js,jsx}"],
	exclude: ["**/*.test.*", "**/*.spec.*", "**/node_modules/**"],
};

/**
 * Configuração resolvida (com defaults aplicados)
 */
export type ResolvedDevtoolsOptions = Required<Omit<JayJsDevtoolsOptions, "overlayStyles">> & {
	overlayStyles: Required<OverlayStyles>;
};
