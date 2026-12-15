/**
 * Each component - declarative list rendering
 * @module @jay-js/system/flow
 */

import { each as eachFn } from "../each/each.js";
import type { EachProps } from "./types.js";

/**
 * Each component - declarative wrapper for list iteration
 *
 * Renders a list of items reactively with efficient keyed updates.
 * This is a JSX-friendly wrapper around the `each()` function,
 * which already manages its own reactive subscriptions internally.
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
	const { data, key, children, fallback } = props;
	return eachFn(data, key, children, fallback);
}
