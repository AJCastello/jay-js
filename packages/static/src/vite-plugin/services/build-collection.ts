import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { jayJsViteOptions } from "../options/jay-js-vite-define-options.js";
import type { IBuildCollection } from "../types/index.js";
import { reduceMetadata } from "../utils/reduce-metadata.js";
import { getParsedFileContent } from "./get-parsed-file-content.js";
import { writeCollection } from "./write-collection.js";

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

export function buildCollection({
	contentPath: _contentPath,
	suffix = "collection",
	format = "js",
	metadata,
	dir,
}: IBuildCollection) {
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
