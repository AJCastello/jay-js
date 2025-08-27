import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TModalBox } from "./ModalBox.types.js";

export function ModalBox<T extends TBaseTagMap = "div">(
	{ ...props }: TModalBox<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["modal-box", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
