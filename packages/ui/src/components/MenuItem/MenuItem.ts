import { mergeClasses } from "../../utils/merge-classes.js";
import type { TBaseTagMap } from "@jay-js/elements";
import { ListItem } from "@jay-js/elements";
import type { TMenuItem } from "./MenuItem.types.js";

export function MenuItem<T extends TBaseTagMap = "li">(
	{ disabled, active, focus, ...props }: TMenuItem<T> = { tag: "li" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([
		disabled ? "disabled" : "",
		active ? "active" : "",
		focus ? "focus" : "",
		props.className,
	]);

	return ListItem({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
