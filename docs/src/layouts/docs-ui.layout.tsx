import { Outlet } from "@jay-js/system";
import { UiSideMenu } from "../components/aside/ui-side-menu";
import { DocsFooter } from "../components/footer/docs-footer";
import { DocsNavBar } from "../components/navbar/docs-nav-bar";

import "../utils/set-nav-style";

export function DocsUi() {
	return (
		<section className="min-h-screen flex flex-col">
			<DocsNavBar />
			<div className="max-w-screen-2xl w-full mx-auto pb-8 pt-20  grow">
				<div>
					<div className="reading-progress" />
					<div className="flex flex-row justify-between">
						<UiSideMenu />
						<Outlet />
					</div>
				</div>
			</div>
			<DocsFooter />
		</section>
	);
}
