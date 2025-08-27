import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TDropdown } from "./Dropdown.types.js";

export function Dropdown<T extends TBaseTagMap = "div">(
	{ position = "dropdown-bottom", openOnHover, forceOpen, toEnd, ...props }: TDropdown<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([
		"dropdown",
		position,
		openOnHover ? "dropdown-hover" : "",
		forceOpen ? "dropdown-open" : "",
		toEnd ? "dropdown-end" : "",
		props.className,
	]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
