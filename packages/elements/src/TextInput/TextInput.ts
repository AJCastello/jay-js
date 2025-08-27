import { Input } from "../Input/Input.js";
import type { TBaseTagMap } from "../Base/Base.types.js";
import type { TTextInput } from "./TextInput.types.js";

export function TextInput<T extends TBaseTagMap = "input">(
	{ ...props }: TTextInput<T> = { tag: "input" },
): HTMLElementTagNameMap[T] {
	return Input<"input">({
		...props,
		tag: "input",
		type: "text",
	}) as HTMLElementTagNameMap[T];
}