import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TModalAction } from "./ModalAction.types.js";

export function ModalAction<T extends TBaseTagMap = "div">(
	{ ...props }: TModalAction<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["modal-action", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
