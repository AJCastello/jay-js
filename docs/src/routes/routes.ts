import { navigate, createRouter, type TRoute } from "@jay-js/system";
import { DocsCollection } from "../layouts/docs-collection.layout";
import { DocsUi } from "../layouts/docs-ui.layout";
import { SiteLayout } from "../layouts/site.layout";
import { ArticleCollection } from "../pages/docs/article-collection";
import { ArticleUi } from "../pages/docs/article-ui";
import { DocsIntro } from "../pages/docs/docs-intro";
import { SystemNavigation } from "../pages/docs/system-navigation";
import { Home } from "../pages/home";

export function Routes() {
	createRouter(
		[
			{
				path: "/",
				element: SiteLayout,
				layout: true,
				children: [
					{
						path: "/",
						element: Home,
					},
				],
			},
			{
				path: "/docs",
				element: DocsIntro,
			},
			{
				path: "/docs/system",
				element: SystemNavigation,
			},
			// Rota dinâmica para qualquer subcoleção do system
			// Ex: /docs/system/state/article/state-overview
			{
				path: "/docs/system/:collection/article",
				element: DocsCollection,
				layout: true,
				children: [
					{
						path: "/:slug",
						element: ArticleCollection,
					},
				],
			},
			{
				path: "/docs/ui",
				element: DocsUi,
				layout: true,
				children: [
					{
						path: "/:slug",
						element: ArticleUi,
					},
				],
			},
		],
		{
			target: "#app",
			onError: (error: any) => {
				if (error.cause === "no-match") {
					navigate("/");
				}
			},
		},
	);
}
