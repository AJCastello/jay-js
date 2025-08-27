import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TDiffResizer } from "./DiffResizer.types.js";

export function DiffResizer<T extends TBaseTagMap = "div">(
	{ ...props }: TDiffResizer<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["diff-resizer", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
