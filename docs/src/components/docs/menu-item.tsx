import { navigate } from "@jay-js/system";
import type { ICollectionArticle } from "../../types";

export function MenuItem({item, dir}: {item: ICollectionArticle; dir: string}) {
	return (
		<div>
			<a
				tabIndex={1}
				href={`/docs/${dir}/${item.slug}`}
				className="relative flex cursor-pointer items-center border-s-2 border-base-content/20 hover:border-primary py-1 ps-4 transition-colors duration-300 no-underline hover:text-primary text-sm"
				onclick={(e: MouseEvent) => {
					e.preventDefault();
					navigate(`/docs/${dir}/${item.slug}`);
				}}
			>
				<p className="whitespace-nowrap font-sans text-[0.85rem] block">
					{item.title}
				</p>
			</a>
		</div>
	);
}
