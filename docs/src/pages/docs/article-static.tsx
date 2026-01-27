import { getParams } from "@jay-js/system";
import { OnThisPage } from "../../components/aside/on-this-page";
import { DocsScrollBullet } from "../../components/docs/docs-scroll-bullet";
import { ArticleFooter } from "../../components/footer/article-footer";
import { Divider } from "../../components/ui/divider";
import type { TArticle, TCollection } from "../../types";
import { contentFormatter } from "../../utils/content-formatter";
import { setTitle } from "../../utils/set-title";
import { useCollection } from "../../utils/use-collection";
import { useContent } from "../../utils/use-content";

export async function ArticleStatic(slug?: string) {
	slug = slug || (getParams().slug as string);
	const articleData = await ArticleStatic.content.get(slug);
	const collectionData = await ArticleStatic.collection.get();

	const articleSection = document.createElement("article");
	articleSection.className = "prose w-full";
	articleSection.innerHTML = articleData.content;

	setTitle(articleData.title);
	const contentFormatted = contentFormatter(articleSection);

	return (
		<section className="grow p-10 flex h-full justify-between gap-6">
			<DocsScrollBullet />
			<div className="grow w-min">
				{contentFormatted.element}
				<Divider />
				<ArticleFooter collection={collectionData} articleId={articleData.articleId} categoryId={articleData.categoryId} directory="static" />
			</div>
			<OnThisPage list={contentFormatted.list} />
		</section>
	);
}

ArticleStatic.content = useContent<TArticle>({
	fileExt: "md",
	dir: "static",
	param: "slug",
});

ArticleStatic.collection = useCollection<TCollection>({
	dir: "static",
	metadata: ["title", "slug", "category", "articleId", "categoryId"],
});
