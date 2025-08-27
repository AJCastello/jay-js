import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TModal } from "./Modal.types.js";

export function Modal<T extends TBaseTagMap = "dialog">(
	{ position, ...props }: TModal<T> = { tag: "dialog" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["modal", position, props.className]);

	return Base({
		...props,
		tag: "dialog",
		className,
	}) as HTMLElementTagNameMap[T];
}
