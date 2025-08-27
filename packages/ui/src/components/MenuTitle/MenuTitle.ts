import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TMenuTitle } from "./MenuTitle.types.js";

export function MenuTitle<T extends TBaseTagMap = "li">(
	{ tag = "li", ...props }: TMenuTitle<T> = { tag: "li" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["menu-title", props.className]);

	return Base({
		tag,
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
