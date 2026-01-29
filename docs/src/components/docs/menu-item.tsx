import { navigate } from "@jay-js/system";
import type { ICollectionArticle } from "../../types";

// Subcoleções do system que usam a rota /docs/system/:collection/article/:slug
const systemSubcollections = ["core", "state", "router", "forms", "i18n", "theme", "dataFetching", "utilities"];

export function MenuItem({item, dir}: {item: ICollectionArticle; dir: string}) {
	let basePath: string;

	if (dir === "ui") {
		// UI: /docs/ui/:slug
		basePath = `/docs/ui`;
	} else if (systemSubcollections.includes(dir)) {
		// Subcoleções do system: /docs/system/:collection/article/:slug
		basePath = `/docs/system/${dir}/article`;
	} else {
		// System root ou outros: /docs/system/article/:slug (fallback)
		basePath = `/docs/system/article`;
	}

	return (
		<div>
			<a
				tabIndex={1}
				href={`${basePath}/${item.slug}`}
				className="relative flex cursor-pointer items-center border-s-2 border-base-content/20 hover:border-primary py-1 ps-4 transition-colors duration-300 no-underline hover:text-primary text-sm"
				onclick={(e: MouseEvent) => {
					e.preventDefault();
					navigate(`${basePath}/${item.slug}`);
				}}
			>
				<p className="whitespace-nowrap font-sans text-[0.85rem] block">
					{item.title}
				</p>
			</a>
		</div>
	);
}
