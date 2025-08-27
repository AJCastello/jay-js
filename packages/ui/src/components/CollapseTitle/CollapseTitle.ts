import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TCollapseTitle } from "./CollapseTitle.types.js";

export function CollapseTitle<T extends TBaseTagMap = "div">(
	{ ...props }: TCollapseTitle<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["collapse-title", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
