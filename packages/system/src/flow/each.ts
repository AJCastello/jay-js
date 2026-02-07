/**
 * Each component - declarative list rendering
 * @module @jay-js/system/flow
 */

import { each as eachFn } from "../each/each.js";
import { effect } from "../state/utils/helpers.js";
import { resolveAccessor, type EachProps } from "./types.js";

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
 * Each component - declarative wrapper for list iteration
 *
 * Renders a list of items reactively with efficient keyed updates.
 * This is a JSX-friendly wrapper around the `each()` function.
 *
 * @example
 * Basic usage:
 * ```tsx
 * <Each data={() => users.value} key="id">
 *   {(user) => <UserCard user={user} />}
 * </Each>
 * ```
 *
 * @example
 * With fallback for empty list:
 * ```tsx
 * <Each data={() => items.value} key="id" fallback={<EmptyState />}>
 *   {(item, index) => (
 *     <li>
 *       {index + 1}. {item.name}
 *     </li>
 *   )}
 * </Each>
 * ```
 *
 * @example
 * With function key selector:
 * ```tsx
 * <Each
 *   data={() => products.value}
 *   key={(product) => `${product.category}-${product.sku}`}
 * >
 *   {(product) => <ProductCard product={product} />}
 * </Each>
 * ```
 */
export function Each<T extends object>(props: EachProps<T>): DocumentFragment {
	const { data, key, fallback, children } = props;

	const start = document.createComment("jayjs-each-wrapper-start");
	const end = document.createComment("jayjs-each-wrapper-end");

	let currentContent: Node | null = null;
	let showingFallback = false;

	function clearContent(): void {
		if (currentContent && currentContent.parentNode) {
			// Remove all nodes between start and end
			let node = start.nextSibling;
			while (node && node !== end) {
				const next = node.nextSibling;
				node.parentNode?.removeChild(node);
				node = next;
			}
		}
		currentContent = null;
	}

	function insertContent(content: Node): void {
		clearContent();

		const parent = end.parentNode;
		if (parent) {
			if (content instanceof DocumentFragment) {
				const nodes = Array.from(content.childNodes);
				for (const n of nodes) {
					parent.insertBefore(n, end);
				}
			} else {
				parent.insertBefore(content, end);
			}
			currentContent = content;
		}
	}

	function update(): void {
		// Wait for mount
		if (!start.parentNode) {
			return;
		}

		const items = resolveAccessor(data);
		const isEmpty = !items || items.length === 0;

		if (isEmpty) {
			if (!showingFallback) {
				showingFallback = true;
				insertContent(normalizeToNode(fallback));
			}
			return;
		}

		showingFallback = false;

		// Create the getter for each()
		const getter = typeof data === "function" ? data : () => data;

		// Use the existing each() function for efficient rendering
		const fragment = eachFn(
			getter as () => T[] | readonly T[] | null | undefined,
			key,
			children,
		);

		insertContent(fragment);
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
