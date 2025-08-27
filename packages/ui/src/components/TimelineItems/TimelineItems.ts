import { mergeClasses } from "../../utils/merge-classes.js";
import type { TBaseTagMap } from "@jay-js/elements";
import { ListItem } from "@jay-js/elements";
import type { TTimelineItems } from "./TimelineItems.types.js";

export function TimelineItems<T extends TBaseTagMap = "li">(
	{ ...props }: TTimelineItems<T> = { tag: "li" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([props.className]);

	return ListItem({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
