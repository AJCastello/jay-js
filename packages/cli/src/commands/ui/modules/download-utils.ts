import path from "node:path";
import fs from "fs-extra";
import { faceChalk, log } from "../../../utils/terminal.js";
import { downloadFromGithub } from "../services/github-downloader.js";

const GITHUB_REPO = "AJCastello/jay-js";
const GITHUB_BRANCH = "main";
const UTILS_PATH = "packages/ui/src/utils";

/**
 * Resultado do download de utilitários
 */
export interface UtilsDownloadResult {
	/** Utilitários baixados com sucesso */
	downloaded: string[];
	/** Utilitários que já existiam (pulados) */
	skipped: string[];
	/** Utilitários que falharam */
	failed: string[];
}

/**
 * Baixa utilitários compartilhados do repositório
 *
 * @param utils - Lista de utilitários a baixar
 * @param targetDir - Diretório de destino (padrão: src/lib)
 * @returns Resultado do download
 *
 * @example
 * ```typescript
 * const result = await downloadUtils(['cn']);
 * ```
 */
export async function downloadUtils(
	utils: string[],
	targetDir?: string,
): Promise<UtilsDownloadResult> {
	// Usar src/lib como diretório padrão (convenção comum)
	const utilsDir = targetDir || path.join(process.cwd(), "src", "lib");

	await fs.ensureDir(utilsDir);

	const result: UtilsDownloadResult = {
		downloaded: [],
		skipped: [],
		failed: [],
	};

	for (const util of utils) {
		try {
			const utilFileName = `${util}.ts`;
			const targetPath = path.join(utilsDir, utilFileName);

			// Verificar se utilitário já existe
			if (await fs.pathExists(targetPath)) {
				log`{dim ℹ} Utilitário {cyan ${util}} já existe - pulando`;
				result.skipped.push(util);
				continue;
			}

			// Baixar utilitário do GitHub
			const remotePath = `${UTILS_PATH}/${utilFileName}`;
			const localFilePath = targetPath;

			await downloadFromGithub({
				repo: GITHUB_REPO,
				branch: GITHUB_BRANCH,
				remotePath,
				localPath: localFilePath,
			});

			log`{green ✓} Utilitário {cyan ${util}} instalado`;
			result.downloaded.push(util);
		} catch (error) {
			console.error(
				faceChalk`{red ✗} Falha ao instalar utilitário ${util}:`,
				error,
			);
			result.failed.push(util);
		}
	}

	return result;
}

/**
 * Verifica se um utilitário existe no projeto
 */
export async function utilExists(
	utilName: string,
	targetDir?: string,
): Promise<boolean> {
	const utilsDir = targetDir || path.join(process.cwd(), "src", "lib");
	const utilPath = path.join(utilsDir, `${utilName}.ts`);
	return await fs.pathExists(utilPath);
}

/**
 * Lista todos os utilitários instalados no projeto
 */
export async function listInstalledUtils(
	targetDir?: string,
): Promise<string[]> {
	const utilsDir = targetDir || path.join(process.cwd(), "src", "lib");

	if (!(await fs.pathExists(utilsDir))) {
		return [];
	}

	const files = await fs.readdir(utilsDir);
	return files
		.filter((file) => file.endsWith(".ts"))
		.map((file) => file.replace(".ts", ""));
}

/**
 * Baixa o utilitário cn.ts (mais comum)
 *
 * Helper específico para o utilitário cn que é usado por TODOS os componentes
 */
export async function downloadCnUtil(targetDir?: string): Promise<boolean> {
	const result = await downloadUtils(["cn"], targetDir);
	return result.downloaded.includes("cn") || result.skipped.includes("cn");
}
