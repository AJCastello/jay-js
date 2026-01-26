import { Outlet } from "@jay-js/system";
import { DocsFooter } from "../components/footer/docs-footer";
import { DocsNavBar } from "../components/navbar/docs-nav-bar";

export function Docs() {
	return (
		<section className="min-h-screen flex flex-col">
			<DocsNavBar />
			<div className="max-w-screen-2xl w-full mx-auto pb-8 pt-20  grow">
				<Outlet />
			</div>
			<DocsFooter />
		</section>
	);
}
