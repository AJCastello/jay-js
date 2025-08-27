import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TBreadcrumbs } from "./Breadcrumbs.types.js";

export function Breadcrumbs<T extends TBaseTagMap = "div">(
	{ ...props }: TBreadcrumbs<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["breadcrumbs", props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
