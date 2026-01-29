import { getCollection } from "virtual:collections/system";
import { groupByCategory } from "../../utils/group-by-category";
import { MenuGroup } from "../docs/menu-group";

export function SystemSideMenu() {
	const entries = getCollection();
	// Transforma CollectionEntry para o formato esperado pelo groupByCategory
	const data = entries.map((entry) => ({
		title: entry.data.title,
		slug: entry.slug,
		category: entry.data.category,
		categoryId: entry.data.categoryId ?? 0,
		articleId: entry.data.articleId ?? 0,
	}));
	const menuItems = groupByCategory(data);
	return (
		<aside className="p-4 w-64 min-w-64">
			{menuItems.map((item) => <MenuGroup item={item} dir="system" />)}
		</aside>
	);
}
