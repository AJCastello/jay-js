import type { TArticleFooter } from "../types";

/**
 * Item mínimo necessário para buscar artigos adjacentes
 */
interface ArticleItem {
	title: string;
	slug: string;
	categoryId: number;
	articleId: number;
}

export function getAdjacentArticles(
	articles: ArticleItem[],
	currentArticleId: number,
	currentCategoryId?: number,
): Array<TArticleFooter> {
	let filteredArticles = articles;

	if (currentCategoryId !== undefined) {
		filteredArticles = articles.filter((article) => article.categoryId === currentCategoryId);
	}

	filteredArticles.sort((a, b) => a.articleId - b.articleId);

	const currentIndex = filteredArticles.findIndex((article) => article.articleId === currentArticleId);
	if (currentIndex === -1) return [];

	const previous = filteredArticles[currentIndex - 1] || {};
	const next = filteredArticles[currentIndex + 1] || {};

	return [
		{ position: "previous", ...previous },
		{ position: "next", ...next },
	] as Array<TArticleFooter>;
}
