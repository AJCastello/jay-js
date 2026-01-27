import { cn } from "../../utils/cn";
import type { TAppIconOptions } from "./icon.types";

export function createIcon(svg: string, options: TAppIconOptions = {}) {
	const classes = cn("w-4", options.className);
	return (
		<div
			{...options}
			className={classes}
			dangerouslySetInnerHTML={{ __html: svg }}
		/>
	);
}
