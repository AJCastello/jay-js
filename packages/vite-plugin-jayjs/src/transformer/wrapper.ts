import generateModule from "@babel/generator";
import * as t from "@babel/types";
import type { Node } from "@babel/types";

const generate = (generateModule as any).default || generateModule;

export function wrapWithValues(node: Node): t.CallExpression {
	const arrowFunction = t.arrowFunctionExpression([], node as t.Expression);

	const valuesCall = t.callExpression(t.identifier("Values"), [arrowFunction]);

	return valuesCall;
}

export function nodeToString(node: Node): string {
	const output = generate(node, {
		compact: true,
		concise: true,
	});

	return output.code;
}

export function shouldWrapProperty(
	propertyName: string,
	hasStateAccess: boolean,
	isEventHandler: boolean,
): boolean {
	if (!hasStateAccess) {
		return false;
	}

	if (isEventHandler) {
		return false;
	}

	return true;
}
