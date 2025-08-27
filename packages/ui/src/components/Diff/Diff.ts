import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TDiff } from "./Diff.types.js";

export function Diff<T extends TBaseTagMap = "div">({ ...props }: TDiff<T> = { tag: "div" }): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["diff", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
