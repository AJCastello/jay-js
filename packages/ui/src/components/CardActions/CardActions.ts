import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TCardActions } from "./CardActions.types.js";

export function CardActions<T extends TBaseTagMap = "div">(
	{ ...props }: TCardActions<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["card-actions", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
