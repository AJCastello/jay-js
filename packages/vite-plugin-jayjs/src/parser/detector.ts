import traverse from "@babel/traverse";
import type { Node } from "@babel/types";
import type { TStateAccessInfo } from "../types/index.js";

export function detectStateAccess(node: Node): TStateAccessInfo {
	const identifiers: string[] = [];
	let found = false;

	traverse(node, {
		MemberExpression(path) {
			if (
				path.node.property.type === "Identifier" &&
				path.node.property.name === "value"
			) {
				found = true;

				if (path.node.object.type === "Identifier") {
					identifiers.push(path.node.object.name);
				}
			}
		},
	});

	return { found, identifiers };
}

export function isEventHandler(propertyName: string): boolean {
	const eventHandlers = [
		"onclick",
		"onchange",
		"oninput",
		"onsubmit",
		"onkeydown",
		"onkeyup",
		"onkeypress",
		"onmousedown",
		"onmouseup",
		"onmousemove",
		"onmouseenter",
		"onmouseleave",
		"onfocus",
		"onblur",
		"onload",
		"onerror",
		"onscroll",
		"onresize",
		"ondblclick",
		"oncontextmenu",
		"ondrag",
		"ondrop",
		"ondragstart",
		"ondragend",
		"ondragover",
		"ondragenter",
		"ondragleave",
		"ontouchstart",
		"ontouchmove",
		"ontouchend",
		"ontouchcancel",
		"onmount",
		"onunmount",
	];

	return eventHandlers.includes(propertyName.toLowerCase());
}

export function isReactiveProperty(propertyName: string): boolean {
	const reactiveProperties = [
		"children",
		"className",
		"style",
		"dataset",
		"id",
		"title",
		"placeholder",
		"value",
		"checked",
		"disabled",
		"readonly",
		"required",
		"hidden",
		"src",
		"href",
		"alt",
		"width",
		"height",
		"type",
		"name",
	];

	return reactiveProperties.includes(propertyName);
}
