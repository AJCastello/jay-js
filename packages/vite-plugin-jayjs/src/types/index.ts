import type { Plugin } from "vite";

export type TPluginOptions = {
	include?: string[];
	exclude?: string[];
	debug?: boolean;
};

export type TTransformResult = {
	code: string;
	map?: string;
};

export type TStateAccessInfo = {
	found: boolean;
	identifiers: string[];
};

export type TPropertyContext = {
	key: string;
	isEventHandler: boolean;
	isReactive: boolean;
};

export type TVitePluginJayJs = (options?: TPluginOptions) => Plugin;
