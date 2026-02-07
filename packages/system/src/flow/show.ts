/**
 * Show component - conditional rendering
 * @module @jay-js/system/flow
 */

import { effect } from "../state/utils/helpers.js";
import { resolveAccessor, type ShowProps } from "./types.js";

/**
 * Normalizes a value to a Node for DOM insertion
 */
function normalizeToNode(value: unknown): Node {
	if (value === null || value === undefined || typeof value === "boolean") {
		return document.createTextNode("");
	}

	if (value instanceof Node) {
		return value;
	}

	if (typeof value === "string" || typeof value === "number") {
		return document.createTextNode(String(value));
	}

	if (Array.isArray(value)) {
		const fragment = document.createDocumentFragment();
		for (const item of value) {
			fragment.appendChild(normalizeToNode(item));
		}
		return fragment;
	}

	return document.createTextNode(String(value));
}

/**
 * Show component for conditional rendering
 *
 * Renders children when the `when` condition is truthy.
 * Optionally renders a fallback when the condition is falsy.
 *
 * @example
 * Basic usage:
 * ```tsx
 * <Show when={() => user.value} fallback={<Spinner />}>
 *   <UserProfile />
 * </Show>
 * ```
 *
 * @example
 * With render function to access the value:
 * ```tsx
 * <Show when={() => user.value}>
 *   {(user) => <div>Hello, {user.name}!</div>}
 * </Show>
 * ```
 */
export function Show<T>(props: ShowProps<T>): DocumentFragment {
	const { when, fallback, children } = props;

	const start = document.createComment("jayjs-show-start");
	const end = document.createComment("jayjs-show-end");

	let currentNodes: Node[] = [];

	function clearContent(): void {
		for (const node of currentNodes) {
			if (node.parentNode) {
				node.parentNode.removeChild(node);
			}
		}
		currentNodes = [];
	}

	function insertContent(content: unknown): void {
		clearContent();

		const node = normalizeToNode(content);

		if (node instanceof DocumentFragment) {
			currentNodes = Array.from(node.childNodes);
		} else {
			currentNodes = [node];
		}

		const parent = end.parentNode;
		if (parent) {
			for (const n of currentNodes) {
				parent.insertBefore(n, end);
			}
		}
	}

	function update(): void {
		// Wait for mount
		if (!start.parentNode) {
			return;
		}

		const condition = resolveAccessor(when);

		if (condition) {
			// Condition is truthy - render children
			let content: unknown;

			if (typeof children === "function") {
				// Render function - pass the resolved value
				content = (children as (item: NonNullable<T>) => unknown)(condition as NonNullable<T>);
			} else {
				content = children;
			}

			insertContent(content);
		} else {
			// Condition is falsy - render fallback
			insertContent(fallback);
		}
	}

	// Schedule initial update after mount
	queueMicrotask(() => {
		effect(update);
	});

	const fragment: DocumentFragment = document.createDocumentFragment();
	fragment.appendChild(start);
	fragment.appendChild(end);
	return fragment;
}
