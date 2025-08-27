import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TFooter } from "./Footer.types.js";

export function Footer<T extends TBaseTagMap = "footer">(
	{ position, direction, ...props }: TFooter<T> = { tag: "footer" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["footer", position, direction, props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
