import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TIndicatorItem } from "./IndicatorItem.types.js";

export function IndicatorItem<T extends TBaseTagMap = "span">(
	{ horizontal, vertical, ...props }: TIndicatorItem<T> = { tag: "span" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["indicator-item", horizontal, vertical, props.className]);

	return Base({
		...props,
		tag: "span",
		className,
	}) as HTMLElementTagNameMap[T];
}
