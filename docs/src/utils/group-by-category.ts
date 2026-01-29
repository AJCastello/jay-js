import type { ICollectionGrouped } from "../types";

/**
 * Item mínimo necessário para agrupamento por categoria
 */
interface GroupableItem {
	title: string;
	slug: string;
	category: string;
	categoryId: number;
	articleId: number;
}

export function groupByCategory(data: GroupableItem[]): Array<ICollectionGrouped> {
	const groupedData: Record<string, ICollectionGrouped> = {};
	data.forEach((item) => {
		if (!groupedData[item.categoryId]) {
			groupedData[item.categoryId] = {
				title: item.category,
				id: item.categoryId,
				articles: [],
			};
		}
		groupedData[item.categoryId].articles.push({
			id: item.articleId,
			title: item.title,
			slug: item.slug,
		});
	});
	const result = Object.values(groupedData).sort((a, b) => a.id - b.id);
	result.forEach((category) => {
		category.articles.sort((a, b) => a.id - b.id);
	});
	return result;
}
