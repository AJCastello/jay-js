import { getAdjacentArticles } from "../../utils/get-adjacents-articles";
import { CardArticleFooter } from "./card-article-footer";

/**
 * Item mínimo necessário para o footer
 */
interface ArticleItem {
	title: string;
	slug: string;
	categoryId: number;
	articleId: number;
}

export function ArticleFooter({
	collection,
	articleId,
	categoryId,
	directory,
}: {
	collection: ArticleItem[];
	articleId: number;
	categoryId: number | undefined;
	directory: string;
}) {
	const adjacentArticles = getAdjacentArticles(collection, articleId, categoryId);
	return (
		<div className="grid grid-cols-2 gap-4">
			{adjacentArticles.map((article) => <CardArticleFooter {...article} directory={directory} />)}
		</div>
	);
}
