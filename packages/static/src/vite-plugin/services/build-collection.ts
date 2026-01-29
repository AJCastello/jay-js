import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { jayJsViteOptions } from "../options/jay-js-vite-define-options.js";
import type { IBuildCollection } from "../types/index.js";
import { reduceMetadata } from "../utils/reduce-metadata.js";
import { getParsedFileContent } from "./get-parsed-file-content.js";
import { writeCollection } from "./write-collection.js";

let hasShownDeprecationWarning = false;

/**
 * Recursively get all files from a directory
 */
function getFilesRecursively(dirPath: string, basePath: string): string[] {
	const entries = readdirSync(dirPath);
	const files: string[] = [];

	for (const entry of entries) {
		const fullPath = join(dirPath, entry);
		const stat = statSync(fullPath);

		if (stat.isDirectory()) {
			files.push(...getFilesRecursively(fullPath, basePath));
		} else if (stat.isFile()) {
			files.push(fullPath);
		}
	}

	return files;
}

/**
 * Build a collection from markdown files in a directory.
 *
 * @deprecated Use the Content Collections API with `defineCollection` and `getCollection` instead.
 * This function generates static `.collection.js` files which is no longer recommended.
 * The new API uses virtual modules for better performance and type safety.
 *
 * @example
 * // Old way (deprecated):
 * buildCollection({ dir: 'blog', metadata: ['title', 'date'] });
 *
 * // New way (recommended):
 * // 1. Create content.config.ts:
 * import { defineCollection } from '@AJCastello/jay-js-static';
 * import { z } from 'zod';
 *
 * const blog = defineCollection({
 *   directory: './src/content/blog',
 *   schema: z.object({ title: z.string(), date: z.coerce.date() })
 * });
 *
 * export default { collections: { blog } };
 *
 * // 2. Use in your code:
 * import { getCollection } from 'virtual:collections/blog';
 * const posts = getCollection();
 *
 * @see https://github.com/AJCastello/jay-js/blob/main/packages/static/docs/MIGRATION-GUIDE.md
 */
export function buildCollection({
	contentPath: _contentPath,
	suffix = "collection",
	format = "js",
	metadata,
	dir,
}: IBuildCollection) {
	// Show deprecation warning only once per session
	if (!hasShownDeprecationWarning) {
		console.warn(
			"\x1b[33m[jay-js/static]\x1b[0m \x1b[1mbuildCollection\x1b[0m is \x1b[33mdeprecated\x1b[0m. " +
				"Use the Content Collections API instead.\n" +
				"  → See: https://github.com/AJCastello/jay-js/blob/main/packages/static/docs/MIGRATION-GUIDE.md\n"
		);
		hasShownDeprecationWarning = true;
	}
	const collectionPath = join(jayJsViteOptions.contentPath, dir);
	const collectionFile = join(jayJsViteOptions.contentPath, `${dir}.${suffix}.${format}`);
	const files = getFilesRecursively(collectionPath, collectionPath);

	const collection: Array<any> = [];

	files.forEach((filePath) => {
		const fileContent = readFileSync(filePath, "utf-8");
		// Use relative path from collection root for the file name
		const relativePath = relative(collectionPath, filePath);
		const parsedContent = getParsedFileContent(relativePath, fileContent);
		const reducedMetadata = reduceMetadata(parsedContent, metadata);
		collection.push(reducedMetadata);
	});

	writeCollection(collection, collectionFile, format);
	return collection;
}
