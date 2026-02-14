import type { Route } from "../../../types/index.js";

export type TBuildCommandOptions = {
	static: boolean;
	prepare: boolean;
};

export type TResolvedRoutes = Map<string, Route>;
