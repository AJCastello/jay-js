import path from "node:path";
import fs from "fs-extra";
import type { HandlerDependency } from "../manifests/types";
import { faceChalk, log } from "../../../utils/terminal.js";
import { downloadFromGithub } from "../services/github-downloader.js";

const GITHUB_REPO = "AJCastello/jay-js";
const GITHUB_BRANCH = "main";
const HANDLERS_PATH = "packages/ui/src/handlers";

/**
 * Resultado do download de handlers
 */
export interface HandlerDownloadResult {
	/** Handlers baixados com sucesso */
	downloaded: string[];
	/** Handlers que já existiam (pulados) */
	skipped: string[];
	/** Handlers que falharam */
	failed: string[];
}

/**
 * Baixa handlers auxiliares do repositório
 *
 * @param handlers - Lista de handlers a baixar
 * @param targetDir - Diretório de destino (padrão: src/handlers)
 * @returns Resultado do download
 *
 * @example
 * ```typescript
 * const result = await downloadHandlers([
 *   { name: 'handle-modal', description: 'Modal handler', prompt: true }
 * ]);
 * ```
 */
export async function downloadHandlers(
	handlers: HandlerDependency[],
	targetDir?: string,
): Promise<HandlerDownloadResult> {
	const handlersDir = targetDir || path.join(process.cwd(), "src", "handlers");

	await fs.ensureDir(handlersDir);

	const result: HandlerDownloadResult = {
		downloaded: [],
		skipped: [],
		failed: [],
	};

	for (const handler of handlers) {
		try {
			const handlerFileName = `${handler.name}.ts`;
			const targetPath = path.join(handlersDir, handlerFileName);

			// Verificar se handler já existe
			if (await fs.pathExists(targetPath)) {
				log`{dim ℹ} Handler {cyan ${handler.name}} já existe - pulando`;
				result.skipped.push(handler.name);
				continue;
			}

			// Baixar handler do GitHub
			const remotePath = `${HANDLERS_PATH}/${handlerFileName}`;
			const localFilePath = targetPath;

			await downloadFromGithub({
				repo: GITHUB_REPO,
				branch: GITHUB_BRANCH,
				remotePath,
				localPath: localFilePath,
			});

			log`{green ✓} Handler {cyan ${handler.name}} instalado`;
			result.downloaded.push(handler.name);
		} catch (error) {
			console.error(
				faceChalk`{red ✗} Falha ao instalar handler ${handler.name}:`,
				error,
			);
			result.failed.push(handler.name);
		}
	}

	return result;
}

/**
 * Verifica se um handler existe no projeto
 */
export async function handlerExists(
	handlerName: string,
	targetDir?: string,
): Promise<boolean> {
	const handlersDir = targetDir || path.join(process.cwd(), "src", "handlers");
	const handlerPath = path.join(handlersDir, `${handlerName}.ts`);
	return await fs.pathExists(handlerPath);
}

/**
 * Lista todos os handlers instalados no projeto
 */
export async function listInstalledHandlers(
	targetDir?: string,
): Promise<string[]> {
	const handlersDir = targetDir || path.join(process.cwd(), "src", "handlers");

	if (!(await fs.pathExists(handlersDir))) {
		return [];
	}

	const files = await fs.readdir(handlersDir);
	return files
		.filter((file) => file.endsWith(".ts"))
		.map((file) => file.replace(".ts", ""));
}

/**
 * Prompt interativo para confirmar instalação de handlers opcionais
 *
 * @param handlers - Handlers com prompt habilitado
 * @returns Handlers confirmados pelo usuário
 */
export async function promptOptionalHandlers(
	handlers: HandlerDependency[],
): Promise<HandlerDependency[]> {
	// Por enquanto, retorna todos (implementação futura com inquirer)
	// TODO: Implementar prompt interativo com inquirer
	return handlers.filter((h) => h.prompt);
}
