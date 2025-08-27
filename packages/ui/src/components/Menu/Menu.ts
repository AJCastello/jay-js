import { mergeClasses } from "../../utils/merge-classes.js";
import type { TBaseTagMap } from "@jay-js/elements";
import { List } from "@jay-js/elements";
import type { TMenu } from "./Menu.types.js";

export function Menu<T extends TBaseTagMap = "ul">(
	{ size, position, ...props }: TMenu<T> = { tag: "ul" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["menu", size, position, props.className]);

	return List({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
