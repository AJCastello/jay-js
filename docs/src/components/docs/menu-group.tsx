import type { ICollectionGrouped } from "../../types";
import { Collapse, CollapseContent, CollapseTitle } from "../ui";
import { MenuItem } from "./menu-item";

export function MenuGroup(item: ICollectionGrouped, dir: string) {
	return Collapse({
		variant: "collapse-arrow",
		tabIndex: 0,
		children: [
			<input type="checkbox" checked={true} />,
			CollapseTitle({
				className: "flex flex-row items-center gap-3 w-full rounded-md p-1",
				children: [
					<span className="whitespace-nowrap text-sm block font-semibold sidebar-item-title">
						{item.title}
					</span>,
				],
			}),
			CollapseContent({
				className: "pb-0",
				children: item.articles.map((article) => MenuItem(article, dir)),
			}),
		],
	});
}
