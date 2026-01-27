import { navigate, createRouter, type TRoute } from "@jay-js/system";
import { DocsSystem } from "../layouts/docs-system.layout";
import { DocsUi } from "../layouts/docs-ui.layout";
import { SiteLayout } from "../layouts/site.layout";
import { ArticleSystem } from "../pages/docs/article-system";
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
			{
				path: "/docs/system/article",
				element: DocsSystem,
				layout: true,
				children: [
					{
						path: "/:slug",
						element: ArticleSystem,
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
