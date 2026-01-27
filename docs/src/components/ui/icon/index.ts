import { Base } from "@jay-js/system";

export function Icon(props: any) {
	return Base({
		tag: "i",
		...props,
		children: props.icon,
	});
}
