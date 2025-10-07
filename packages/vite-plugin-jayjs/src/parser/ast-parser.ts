import { parse } from "@babel/parser";
import type { File } from "@babel/types";

export function parseCode(code: string, filename: string): File | null {
	try {
		const ast = parse(code, {
			sourceType: "module",
			plugins: ["typescript", "jsx"],
			sourceFilename: filename,
		});

		return ast;
	} catch (error) {
		console.error(`Failed to parse ${filename}:`, error);
		return null;
	}
}

export function isJayJsFile(code: string): boolean {
	const jayJsImportPatterns = [
		/@jay-js\/elements/,
		/@jay-js\/ui/,
		/@jay-js\/system/,
		/from\s+["']\.\.?\/.*elements/,
		/from\s+["']\.\.?\/.*ui/,
	];

	return jayJsImportPatterns.some((pattern) => pattern.test(code));
}
