import type { Node } from "@babel/types";
import type { TStateAccessInfo } from "../types/index.js";

export function detectStateAccess(node: Node): TStateAccessInfo {
	const identifiers: string[] = [];
	let found = false;

	function walk(n: any): void {
		if (!n || typeof n !== "object") return;

		if (n.type === "MemberExpression") {
			if (
				n.property?.type === "Identifier" &&
				n.property?.name === "value"
			) {
				found = true;

				if (n.object?.type === "Identifier") {
					identifiers.push(n.object.name);
				}
			}
		}

		for (const key in n) {
			if (key === "loc" || key === "range" || key === "leadingComments" || key === "trailingComments") {
				continue;
			}

			const value = n[key];
			if (Array.isArray(value)) {
				value.forEach(walk);
			} else if (value && typeof value === "object") {
				walk(value);
			}
		}
	}

	walk(node);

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
