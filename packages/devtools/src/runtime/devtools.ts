// Placeholder - será implementado na tarefa "Implementar runtime core do devtools"
import type { ResolvedDevtoolsOptions } from "../plugin/types.js";

export interface DevtoolsPanel {
	id: string;
	name: string;
	init(): void;
	destroy(): void;
	render(): HTMLElement | null;
}

export class JayJsDevtoolsRuntime {
	constructor(_config: ResolvedDevtoolsOptions) {
		// Placeholder
	}
}
