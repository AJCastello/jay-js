import type { TCollection } from "../../types";
import { groupByCategory } from "../../utils/group-by-category";
import { useCollection } from "../../utils/use-collection";
import { MenuGroup } from "../docs/menu-group";

export async function CliSideMenu() {
	const data = await CliSideMenu.collection.get();
	const menuItems = groupByCategory(data);
	return (
		<aside className="p-4 w-64 min-w-64">
			{menuItems.map((item) => <MenuGroup item={item} dir="cli" />)}
		</aside>
	);
}

CliSideMenu.collection = useCollection<TCollection>({
	dir: "cli",
	metadata: ["title", "slug", "category", "categoryId", "articleId"],
});
