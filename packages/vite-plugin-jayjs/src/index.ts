import type { Plugin } from "vite";
import { parseCode, isJayJsFile } from "./parser/ast-parser.js";
import { transformAST } from "./transformer/transform.js";
import {
	generateHash,
	getCachedTransform,
	setCachedTransform,
} from "./optimizer/cache.js";
import type { TPluginOptions, TVitePluginJayJs } from "./types/index.js";

export const jayJsReactivePlugin: TVitePluginJayJs = (
	options: TPluginOptions = {},
): Plugin => {
	const {
		include = ["**/*.ts", "**/*.tsx"],
		exclude = ["node_modules/**", "dist/**"],
		debug = false,
	} = options;

	return {
		name: "vite-plugin-jayjs-reactive",
		enforce: "pre",

		transform(code, id) {
			const isTargetFile = id.includes('desire-state') || id.includes('src/pages');

			if (debug && isTargetFile) {
				console.log(`\n[Plugin] Checking file: ${id}`);
			}

			if (!shouldTransform(id, include, exclude, debug)) {
				return null;
			}

			if (!isJayJsFile(code)) {
				if (debug && isTargetFile) {
					console.log(`[Plugin] Not a JayJS file: ${id}`);
				}
				return null;
			}

			if (debug) {
				console.log(`\n=== [Plugin] Processing JayJS file ===\n${id}\n`);
			}

			const hash = generateHash(code);
			const cached = getCachedTransform(hash);

			if (cached) {
				if (debug) {
					console.log(`[Cache Hit] ${id}`);
				}
				return {
					code: cached,
					map: null,
				};
			}

			const ast = parseCode(code, id);
			if (!ast) {
				return null;
			}

			const result = transformAST(ast, debug);

			if (result.code !== code) {
				setCachedTransform(hash, result.code);

				if (debug) {
					console.log(`[Transformed] ${id}`);
				}

				return {
					code: result.code,
					map: result.map ? JSON.parse(result.map) : null,
				};
			}

			return null;
		},
	};
};

function shouldTransform(
	id: string,
	include: string[],
	exclude: string[],
	debug = false,
): boolean {
	const isTargetFile = id.includes('desire-state') || id.includes('src/pages');

	const excludeMatch = exclude.find((pattern) => matchPattern(id, pattern));
	if (excludeMatch) {
		if (debug && isTargetFile) {
			console.log(`[Plugin] Excluded by pattern "${excludeMatch}": ${id}`);
		}
		return false;
	}

	const includeMatch = include.find((pattern) => matchPattern(id, pattern));
	if (!includeMatch) {
		if (debug && isTargetFile) {
			console.log(`[Plugin] No include pattern matched for: ${id}`);
			console.log(`[Plugin] Include patterns:`, include);
		}
		return false;
	}

	if (debug && isTargetFile) {
		console.log(`[Plugin] Matched include pattern "${includeMatch}": ${id}`);
	}
	return true;
}

function matchPattern(path: string, pattern: string): boolean {
	if (pattern.startsWith('**')) {
		const suffix = pattern.slice(2);
		const regexPattern = suffix
			.replace(/\./g, "\\.")
			.replace(/\*/g, "[^/]*");
		const regex = new RegExp(`${regexPattern}$`);
		return regex.test(path);
	}

	const regexPattern = pattern
		.replace(/\./g, "\\.")
		.replace(/\*\*/g, ".*")
		.replace(/\*/g, "[^/]*");

	const regex = new RegExp(`${regexPattern}$`);
	return regex.test(path);
}

export default jayJsReactivePlugin;
