import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TDiffItem } from "./DiffItem.types.js";

export function DiffItem<T extends TBaseTagMap = "div">(
	{ side, ...props }: TDiffItem<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([side === "left" ? "diff-left" : "diff-right", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
