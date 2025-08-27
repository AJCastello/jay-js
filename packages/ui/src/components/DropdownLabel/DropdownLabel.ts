import { Base } from "@jay-js/elements";
import type { TBase, TBaseTagMap } from "@jay-js/elements";

export function DropdownLabel<T extends TBaseTagMap = "label">(
	{ ...props }: TBase<T> = { tag: "label" },
): HTMLElementTagNameMap[T] {
	return Base({
		...props,
		tabIndex: 0,
		tag: "label",
	}) as HTMLElementTagNameMap[T];
}
