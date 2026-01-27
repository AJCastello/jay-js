import type { TOnThisPageList, TOnThisPageListItem } from "../../types";

function TopicsItem(item: TOnThisPageListItem) {
	return (
		<a
			href={`#${item.id}`}
			className="no-underline hover:text-primary text-xs p-2 hover:bg-base-200/50 border-l-2 border-transparent hover:border-primary hover:border-l-2 docs-article-topics"
		>
			{item.textContent}
		</a>
	);
}

export function OnThisPage({list}: {list: TOnThisPageList}) {
	return (
		<aside className="p-4 w-56 min-w-56 sticky top-20 h-full flex flex-col gap-4">
			<p className="text-lg font-semibold">On this page</p>
			<ul className="flex flex-col gap-1">
				{list.map(TopicsItem)}
			</ul>
		</aside>
	);
}

OnThisPage.island = true;
