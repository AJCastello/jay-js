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

export async function ArticleSystem(slug?: string) {
	slug = slug || (getParams().slug as string);
	const articleData = await ArticleSystem.content.get(slug);
	const collectionData = await ArticleSystem.collection.get();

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
				<ArticleFooter collection={collectionData} articleId={articleData.articleId} categoryId={articleData.categoryId} directory="system" />
			</div>
			<OnThisPage list={contentFormatted.list} />
		</section>
	);
}

ArticleSystem.content = useContent<TArticle>({
	fileExt: "md",
	dir: "system",
	param: "slug",
});

ArticleSystem.collection = useCollection<TCollection>({
	dir: "system",
	metadata: ["title", "slug", "category", "articleId", "categoryId"],
});
