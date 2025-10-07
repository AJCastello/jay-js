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
			if (!shouldTransform(id, include, exclude)) {
				return null;
			}

			if (!isJayJsFile(code)) {
				return null;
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
): boolean {
	if (exclude.some((pattern) => matchPattern(id, pattern))) {
		return false;
	}

	return include.some((pattern) => matchPattern(id, pattern));
}

function matchPattern(path: string, pattern: string): boolean {
	const regexPattern = pattern
		.replace(/\./g, "\\.")
		.replace(/\*\*/g, ".*")
		.replace(/\*/g, "[^/]*");

	const regex = new RegExp(`^${regexPattern}$`);
	return regex.test(path);
}

export default jayJsReactivePlugin;
