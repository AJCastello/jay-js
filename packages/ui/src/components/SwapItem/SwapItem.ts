import { mergeClasses } from "../../utils/merge-classes.js";
import type { TBaseTagMap } from "@jay-js/elements";
import { Box } from "@jay-js/elements";
import type { TSwapItem } from "./SwapItem.types.js";

export function SwapItem<T extends TBaseTagMap = "div">(
	{ state, ...props }: TSwapItem<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([state, props.className]);

	return Box({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
