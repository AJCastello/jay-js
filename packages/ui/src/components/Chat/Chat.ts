import { mergeClasses } from "../../utils/merge-classes.js";
import { Base } from "@jay-js/elements";
import type { TBaseTagMap } from "@jay-js/elements";
import type { TChat } from "./Chat.types.js";

export function Chat<T extends TBaseTagMap = "div">(
	{ position = "chat-start", ...props }: TChat<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {
	const className = mergeClasses(["chat", position, props.className]);

	return Base({
		...props,
		className,
	}) as HTMLElementTagNameMap[T];
}
