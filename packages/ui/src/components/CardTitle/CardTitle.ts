import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TCardTitle } from "./CardTitle.types.js";

export function CardTitle<T extends TBaseTagMap = "h1">(
	{ ...props }: TCardTitle<T> = { tag: "h1" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["card-title", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
