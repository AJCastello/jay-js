// node.js modules
import { writeFileSync } from "node:fs";

/**
 * Write a collection to a file.
 *
 * @deprecated This function is part of the legacy collection system.
 * Use the Content Collections API with virtual modules instead.
 * Virtual modules don't require writing files to disk.
 *
 * @internal Used by deprecated `buildCollection` function.
 * @see https://github.com/AJCastello/jay-js/blob/main/packages/static/docs/MIGRATION-GUIDE.md
 */
export function writeCollection(collection: Array<any>, collectionFile: string, format: string) {
	if (format === "json") {
		const collectionFileContent = JSON.stringify(collection, null, 2);
		writeFileSync(collectionFile, collectionFileContent);
		return;
	}
	const collectionFileContent = `export default ${JSON.stringify(collection, null, 2)};`;
	writeFileSync(collectionFile, collectionFileContent);
}
