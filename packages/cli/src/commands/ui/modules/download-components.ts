import path from "node:path";
import fs from "fs-extra";
import { faceChalk, log } from "../../../utils/terminal.js";
import { downloadFromGithub } from "../services/github-downloader.js";
import { validateComponent } from "../utils/validate-component.js";
import {
	resolveDependencies,
	formatDependencyTree,
	getResolutionStats,
	type ResolutionOptions,
} from "./resolve-dependencies.js";
import { downloadHandlers } from "./download-handlers.js";
import { downloadUtils } from "./download-utils.js";

const GITHUB_REPO = "AJCastello/jay-js";
const GITHUB_BRANCH = "main";
const COMPONENTS_PATH = "packages/ui/src/components";

/**
 * Opções de download de componentes
 */
export interface DownloadOptions extends ResolutionOptions {
	/** Modo dry-run (apenas mostra o que seria instalado) */
	dryRun?: boolean;
	/** Mostrar árvore de dependências */
	showTree?: boolean;
}

/**
 * Resultado do download de componentes
 */
export interface DownloadResult {
	components: {
		downloaded: string[];
		skipped: string[];
		failed: string[];
	};
	handlers: {
		downloaded: string[];
		skipped: string[];
		failed: string[];
	};
	utils: {
		downloaded: string[];
		skipped: string[];
		failed: string[];
	};
}

/**
 * Baixa componentes com resolução automática de dependências
 *
 * @param componentNames - Nomes dos componentes a instalar
 * @param options - Opções de download
 * @returns Resultado do download
 */
export async function downloadComponents(
	componentNames: string[],
	options: DownloadOptions = {},
): Promise<DownloadResult> {
	const {
		dryRun = false,
		showTree = true,
		includeOptional = false,
		componentsOnly = false,
	} = options;

	// Resolver dependências
	log`{cyan 📦} Resolvendo dependências...`;
	const resolution = resolveDependencies(componentNames, {
		includeOptional,
		componentsOnly,
	});

	const stats = getResolutionStats(resolution);

	// Mostrar árvore de dependências
	if (showTree) {
		log`{gray \nDependências resolvidas:}`;
		const tree = formatDependencyTree(resolution.tree);
		for (const line of tree) {
			console.log(`  ${line}`);
		}
		console.log();
	}

	// Mostrar estatísticas
	log`{gray Resumo:}`;
	log`  {cyan •} ${stats.totalComponents} componente(s)`;
	if (!componentsOnly) {
		log`  {cyan •} ${stats.totalHandlers} handler(s)`;
		log`  {cyan •} ${stats.totalUtils} utilitário(s)`;
		log`  {cyan •} ${stats.totalNpm} pacote(s) npm`;
	}
	console.log();

	// Modo dry-run
	if (dryRun) {
		log`{yellow ℹ} Modo dry-run - nenhum arquivo será baixado`;
		return {
			components: { downloaded: [], skipped: [], failed: [] },
			handlers: { downloaded: [], skipped: [], failed: [] },
			utils: { downloaded: [], skipped: [], failed: [] },
		};
	}

	const result: DownloadResult = {
		components: { downloaded: [], skipped: [], failed: [] },
		handlers: { downloaded: [], skipped: [], failed: [] },
		utils: { downloaded: [], skipped: [], failed: [] },
	};

	const componentsDir = path.join(process.cwd(), "src", "components", "ui");
	await fs.ensureDir(componentsDir);

	// Baixar componentes na ordem correta (dependências primeiro)
	log`{cyan ⬇️  Baixando componentes...}`;
	for (const component of resolution.components) {
		try {
			const targetPath = path.join(componentsDir, component);

			// Verificar se componente já existe
			if (await fs.pathExists(targetPath)) {
				log`{dim ℹ} Componente {cyan ${component}} já existe - pulando`;
				result.components.skipped.push(component);
				continue;
			}

			const componentPath = `${COMPONENTS_PATH}/${component}`;

			await downloadFromGithub({
				repo: GITHUB_REPO,
				branch: GITHUB_BRANCH,
				remotePath: componentPath,
				localPath: targetPath,
			});

			log`{green ✓} Componente {cyan ${component}} instalado`;
			result.components.downloaded.push(component);
		} catch (error) {
			console.error(
				faceChalk`{red ✗} Falha ao instalar componente ${component}:`,
				error,
			);
			result.components.failed.push(component);
		}
	}

	// Baixar handlers (se não for componentsOnly)
	if (!componentsOnly && resolution.handlers.length > 0) {
		console.log();
		log`{cyan ⬇️  Baixando handlers...}`;
		const handlersResult = await downloadHandlers(resolution.handlers);
		result.handlers = handlersResult;
	}

	// Baixar utilitários (se não for componentsOnly)
	if (!componentsOnly && resolution.utils.length > 0) {
		console.log();
		log`{cyan ⬇️  Baixando utilitários...}`;
		const utilsResult = await downloadUtils(resolution.utils);
		result.utils = utilsResult;
	}

	// Resumo final
	console.log();
	log`{green ✅ Instalação concluída!}`;
	log`  {gray •} ${result.components.downloaded.length} componente(s) instalado(s)`;
	if (result.components.skipped.length > 0) {
		log`  {gray •} ${result.components.skipped.length} componente(s) pulado(s) (já existiam)`;
	}
	if (!componentsOnly) {
		log`  {gray •} ${result.handlers.downloaded.length} handler(s) instalado(s)`;
		log`  {gray •} ${result.utils.downloaded.length} utilitário(s) instalado(s)`;
	}

	// Mostrar avisos de pacotes npm
	if (!componentsOnly && resolution.npm.length > 0) {
		console.log();
		log`{yellow ⚠️  Dependências npm necessárias:}`;
		for (const pkg of resolution.npm) {
			log`  {gray •} ${pkg}`;
		}
		log`{yellow \nInstale com:} npm install ${resolution.npm.join(" ")}`;
	}

	return result;
}
