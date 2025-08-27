import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { IBadge } from "./Badge.types.js";

export function Badge<T extends TBaseTagMap = "div">(
	{ variant, color, size, ...props }: IBadge<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["badge", variant, color, size, props.className]);

	return Base({
		tag: "span",
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
