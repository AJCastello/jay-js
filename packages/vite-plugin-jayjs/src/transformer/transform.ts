import traverseModule from "@babel/traverse";
import generateModule from "@babel/generator";
import * as t from "@babel/types";
import type { File } from "@babel/types";
import { detectStateAccess, isEventHandler } from "../parser/detector.js";
import { wrapWithValues, shouldWrapProperty } from "./wrapper.js";
import type { TTransformResult } from "../types/index.js";

const traverse = (traverseModule as any).default || traverseModule;
const generate = (generateModule as any).default || generateModule;

export function transformAST(ast: File, debug = false): TTransformResult {
	let hasTransformations = false;
	let needsValuesImport = false;

	traverse(ast, {
		CallExpression(path: any) {
			if (!isJayJsComponentCall(path.node)) {
				return;
			}

			const args = path.node.arguments;
			if (args.length === 0 || args[0].type !== "ObjectExpression") {
				return;
			}

			const propsObject = args[0];

			for (const prop of propsObject.properties) {
				if (prop.type !== "ObjectProperty") {
					continue;
				}

				if (prop.key.type !== "Identifier") {
					continue;
				}

				const propertyName = prop.key.name;
				const propertyValue = prop.value;

				const stateInfo = detectStateAccess(propertyValue);

				if (!stateInfo.found) {
					continue;
				}

				const isHandler = isEventHandler(propertyName);

				if (shouldWrapProperty(propertyName, stateInfo.found, isHandler)) {
					const wrappedValue = wrapWithValues(propertyValue);
					prop.value = wrappedValue;
					hasTransformations = true;
					needsValuesImport = true;

					if (debug) {
						console.log(
							`[Transform] Property "${propertyName}" wrapped with Values()`,
						);
					}
				}
			}
		},
	});

	if (needsValuesImport) {
		addValuesImport(ast);
	}

	const output = generate(
		ast,
		{
			sourceMaps: true,
			retainLines: true,
		},
		"",
	);

	return {
		code: output.code,
		map: JSON.stringify(output.map),
	};
}

function isJayJsComponentCall(node: t.CallExpression): boolean {
	if (node.callee.type === "Identifier") {
		const name = node.callee.name;
		return /^[A-Z]/.test(name);
	}

	return false;
}

function addValuesImport(ast: File): void {
	const hasValuesImport = ast.program.body.some((node) => {
		if (node.type === "ImportDeclaration") {
			if (node.source.value === "@jay-js/system") {
				return node.specifiers.some(
					(spec) =>
						spec.type === "ImportSpecifier" &&
						spec.imported.type === "Identifier" &&
						spec.imported.name === "Values",
				);
			}
		}
		return false;
	});

	if (!hasValuesImport) {
		const systemImportIndex = ast.program.body.findIndex((node) => {
			if (node.type === "ImportDeclaration") {
				return node.source.value === "@jay-js/system";
			}
			return false;
		});

		if (systemImportIndex !== -1) {
			const importDecl = ast.program.body[
				systemImportIndex
			] as t.ImportDeclaration;
			const valuesSpecifier = t.importSpecifier(
				t.identifier("Values"),
				t.identifier("Values"),
			);
			importDecl.specifiers.push(valuesSpecifier);
		} else {
			const valuesImport = t.importDeclaration(
				[t.importSpecifier(t.identifier("Values"), t.identifier("Values"))],
				t.stringLiteral("@jay-js/system"),
			);
			ast.program.body.unshift(valuesImport);
		}
	}
}
