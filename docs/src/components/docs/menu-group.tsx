import type { ICollectionGrouped } from "../../types";
import { Collapse, CollapseContent, CollapseTitle } from "../ui";
import { MenuItem } from "./menu-item";

export function MenuGroup({item, dir}: {item: ICollectionGrouped; dir: string}) {
	return (
		<Collapse variant="collapse-arrow" tabIndex={0}>
			<input type="checkbox" checked={true} />
			<CollapseTitle className="flex flex-row items-center gap-3 w-full rounded-md p-1">
				<span className="whitespace-nowrap text-sm block font-semibold sidebar-item-title">
					{item.title}
				</span>
			</CollapseTitle>
			<CollapseContent className="pb-0">
				{item.articles.map((article) => <MenuItem item={article} dir={dir} />)}
			</CollapseContent>
		</Collapse>
	);
}
