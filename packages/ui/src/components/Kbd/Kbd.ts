import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TKbd } from "./Kbd.types.js";

export function Kbd<T extends TBaseTagMap = "kbd">(
	{ size, ...props }: TKbd<T> = { tag: "kbd" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["kbd", size, props.className]);

	return Base({
		tag: "kbd",
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
