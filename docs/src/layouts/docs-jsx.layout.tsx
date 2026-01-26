import { Outlet } from "@jay-js/system";
import { DocsFooter } from "../components/footer/docs-footer";
import { DocsNavBar } from "../components/navbar/docs-nav-bar";

import "../utils/set-nav-style";
import { JsxSideMenu } from "../components/aside/jsx-side-menu";

export function DocsJsx() {
	return (
		<section className="min-h-screen flex flex-col">
			<DocsNavBar />
			<div className="max-w-screen-2xl w-full mx-auto pb-8 pt-20  grow">
				<div>
					<div className="reading-progress" />
					<div className="flex flex-row justify-between">
						<JsxSideMenu />
						<Outlet />
					</div>
				</div>
			</div>
			<DocsFooter />
		</section>
	);
}
