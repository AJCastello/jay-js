import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TTabs } from "./Tabs.types.js";

export function Tabs<T extends TBaseTagMap = "div">(
	{ variant, ...props }: TTabs<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["tabs", variant, props.className]);

	return Base({
		...props,
		role: "tablist",
		className,
	}) as HTMLElementTagNameMap[T];
}
