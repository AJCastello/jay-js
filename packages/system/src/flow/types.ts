/**
 * Types for flow control components
 * @module @jay-js/system/flow
 */

/**
 * A reactive accessor function that returns a value
 */
export type Accessor<T> = () => T;

/**
 * Value that can be either static or reactive
 */
export type MaybeAccessor<T> = T | Accessor<T>;

/**
 * Resolves a MaybeAccessor to its value
 */
export function resolveAccessor<T>(value: MaybeAccessor<T>): T {
	return typeof value === "function" ? (value as Accessor<T>)() : value;
}

/**
 * JSX child element type
 */
export type JSXElement = Node | string | number | boolean | Promise<HTMLElement | DocumentFragment> | null | undefined;

/**
 * Children can be a single element, array of elements, or a render function
 */
export type FlowChildren<T = void> = T extends void
	? JSXElement | JSXElement[]
	: (item: T) => JSXElement | JSXElement[];

/**
 * Props for the Show component
 */
export type ShowProps<T> = {
	/**
	 * Condition to evaluate. When truthy, children are rendered.
	 * Can be a static value or reactive accessor.
	 */
	when: MaybeAccessor<T | null | undefined | false>;

	/**
	 * Content to render when condition is falsy
	 */
	fallback?: JSXElement;

	/**
	 * Content to render when condition is truthy.
	 * Can be a render function that receives the resolved value.
	 */
	children: JSXElement | ((item: NonNullable<T>) => JSXElement);
};

/**
 * Key selector for Each component
 */
export type KeySelector<T> = keyof T | ((item: T, index: number) => string | number | symbol);

/**
 * Props for the Each component
 */
export type EachProps<T extends object> = {
	/**
	 * Data source - reactive accessor returning array
	 */
	data: () => T[] | readonly T[] | null | undefined;

	/**
	 * Key property or function for tracking items
	 */
	key: KeySelector<T>;

	/**
	 * Content to render when array is empty or null
	 */
	fallback?: JSXElement;

	/**
	 * Render function for each item
	 */
	children: (item: T, index: number) => JSXElement;
};
