import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TAlert } from "./Alert.types.js";

export function Alert<T extends TBaseTagMap = "div">(
	{ severity = "alert-info", direction, variation, ...props }: TAlert<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["alert", severity, direction, variation, props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
