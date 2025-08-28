import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TLoading } from "./loading.types.js";

export function Loading<T extends TBaseTagMap = "span">(
	{ type = "loading-spinner", size = "loading-md", ...props }: TLoading<T> = { tag: "span" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses("loading", type, size, props.className);

	return Base({
		tag: "span",
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
