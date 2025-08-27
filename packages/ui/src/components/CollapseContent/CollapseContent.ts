import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TCollapseContent } from "./CollapseContent.types.js";

export function CollapseContent<T extends TBaseTagMap = "div">(
	{ ...props }: TCollapseContent<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["collapse-content", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
