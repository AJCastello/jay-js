import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TBottomNavigationItem } from "./BottomNavigationItem.types.js";

export function BottomNavigationItem<T extends TBaseTagMap = "div">(
	{ active, disabled, ...props }: TBottomNavigationItem<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([active ? "active" : "", disabled ? "disabled" : "", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
