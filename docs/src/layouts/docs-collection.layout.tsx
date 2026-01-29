import { getParams, Outlet } from "@jay-js/system";
import { CollectionSideMenu } from "../components/aside/collection-side-menu";
import { Breadcrumbs } from "../components/docs/breadcrumbs";
import { DocsFooter } from "../components/footer/docs-footer";
import { DocsNavBar } from "../components/navbar/docs-nav-bar";

import "../utils/set-nav-style";

/**
 * Layout genérico para documentação de coleções.
 * Usa o parâmetro :collection da rota para determinar qual coleção exibir.
 */
export function DocsCollection() {
	const { collection } = getParams();

	return (
		<section className="min-h-screen flex flex-col">
			<DocsNavBar />
			<div className="max-w-screen-2xl w-full mx-auto pb-8 pt-20 grow px-4">
				<div className="reading-progress" />
				<Breadcrumbs section={collection as string} />
				<div className="flex flex-row justify-between gap-4">
					{/* Sidebar - hidden on mobile, shown on lg+ */}
					<aside className="hidden lg:block sticky top-20 h-[calc(100vh-6rem)] overflow-y-auto">
						<CollectionSideMenu collection={collection as string} />
					</aside>
					{/* Main content */}
					<main className="grow min-w-0">
						<Outlet />
					</main>
				</div>
			</div>
			<DocsFooter />
		</section>
	);
}
