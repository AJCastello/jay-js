import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { ITimelineItem } from "./TimelineItem.types.js";

export function TimelineItem<T extends TBaseTagMap = "div">(
	{ component, boxed, ...props }: ITimelineItem<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses([component, boxed ? "timeline-box" : "", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
