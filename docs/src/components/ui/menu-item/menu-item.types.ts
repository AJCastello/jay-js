import type { TBaseTagMap, TListItem } from "@jay-js/system";

export type TMenuItem<T extends TBaseTagMap> = {
	disabled?: boolean;
	active?: boolean;
	focus?: boolean;
} & TListItem<T>;
