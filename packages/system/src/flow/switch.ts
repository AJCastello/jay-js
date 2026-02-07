/**
 * Switch and Match components - multiple conditional rendering
 * @module @jay-js/system/flow
 */

import { effect } from "../state/utils/helpers.js";
import {
	MATCH_MARKER,
	resolveAccessor,
	type MatchComponent,
	type MatchProps,
	type SwitchProps,
} from "./types.js";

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
 * Match component - defines a condition within a Switch
 *
 * Must be used as a direct child of Switch.
 * The first Match with a truthy `when` condition will be rendered.
 *
 * @example
 * ```tsx
 * <Switch>
 *   <Match when={() => status.value === 'loading'}>
 *     <Spinner />
 *   </Match>
 *   <Match when={() => status.value === 'error'}>
 *     <ErrorMessage />
 *   </Match>
 *   <Match when={() => status.value === 'success'}>
 *     <Content />
 *   </Match>
 * </Switch>
 * ```
 */
export function Match<T>(props: MatchProps<T>): DocumentFragment {
	return {
		[MATCH_MARKER]: true,
		when: props.when,
		children: props.children,
	} as unknown as DocumentFragment;
}

/**
 * Checks if a value is a Match component
 */
function isMatchComponent(value: unknown): value is MatchComponent<unknown> {
	return (
		typeof value === "object" &&
		value !== null &&
		MATCH_MARKER in value &&
		(value as any)[MATCH_MARKER] === true
	);
}

/**
 * Extracts Match components from children
 */
function extractMatches(children: unknown): MatchComponent<unknown>[] {
	const matches: MatchComponent<unknown>[] = [];

	if (Array.isArray(children)) {
		for (const child of children) {
			if (isMatchComponent(child)) {
				matches.push(child);
			} else if (Array.isArray(child)) {
				matches.push(...extractMatches(child));
			}
		}
	} else if (isMatchComponent(children)) {
		matches.push(children);
	}

	return matches;
}

/**
 * Switch component - renders the first matching condition
 *
 * Evaluates Match children in order and renders the first one
 * whose `when` condition is truthy. If none match, renders the fallback.
 *
 * @example
 * Basic usage:
 * ```tsx
 * <Switch fallback={<NotFound />}>
 *   <Match when={() => route.value === 'home'}>
 *     <Home />
 *   </Match>
 *   <Match when={() => route.value === 'about'}>
 *     <About />
 *   </Match>
 * </Switch>
 * ```
 *
 * @example
 * With query states:
 * ```tsx
 * <Switch>
 *   <Match when={() => query.isLoading}>
 *     <Spinner />
 *   </Match>
 *   <Match when={() => query.isError}>
 *     <Error error={query.error} />
 *   </Match>
 *   <Match when={() => query.isSuccess}>
 *     <Content data={query.data} />
 *   </Match>
 * </Switch>
 * ```
 */
export function Switch(props: SwitchProps): DocumentFragment {
	const { fallback, children } = props;

	const start = document.createComment("jayjs-switch-start");
	const end = document.createComment("jayjs-switch-end");

	let currentNodes: Node[] = [];
	const matches = extractMatches(children);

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

		// Find the first matching condition
		for (const match of matches) {
			const condition = resolveAccessor(match.when);

			if (condition) {
				// This match is truthy - render its children
				let content: unknown;

				if (typeof match.children === "function") {
					content = (match.children as (item: unknown) => unknown)(condition);
				} else {
					content = match.children;
				}

				insertContent(content);
				return;
			}
		}

		// No match found - render fallback
		insertContent(fallback);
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
