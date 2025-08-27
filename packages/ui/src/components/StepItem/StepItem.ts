import { mergeClasses } from "../../utils/merge-classes.js";
import type { TBaseTagMap } from "@jay-js/elements";
import { ListItem } from "@jay-js/elements";
import type { TStepItem } from "./StepItem.types.js";

export function StepItem<T extends TBaseTagMap = "li">(
	{ color, ...props }: TStepItem<T> = { tag: "li" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["step", color, props.className]);

	return ListItem({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
