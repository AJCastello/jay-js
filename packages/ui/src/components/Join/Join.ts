import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TJoin } from "./Join.types.js";

export function Join<T extends TBaseTagMap = "div">({ ...props }: TJoin<T> = { tag: "div" }): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["join", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
