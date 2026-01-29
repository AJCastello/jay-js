import { getParams } from "@jay-js/system";
import { getCollection, getEntry } from "virtual:collections/system";
import { OnThisPage } from "../../components/aside/on-this-page";
import { DocsScrollBullet } from "../../components/docs/docs-scroll-bullet";
import { ArticleFooter } from "../../components/footer/article-footer";
import { Divider } from "../../components/ui/divider";
import { contentFormatter } from "../../utils/content-formatter";
import { setTitle } from "../../utils/set-title";

export function ArticleSystem(slug?: string) {
	slug = slug || (getParams().slug as string);

	// Busca o artigo pelo slug
	const entry = getEntry(slug);
	if (!entry) {
		return <div className="p-10">Artigo não encontrado: {slug}</div>;
	}

	// Busca toda a coleção para o footer
	const entries = getCollection();

	console.log("System Article Entry:", entries);

	const collectionData = entries.map((e) => ({
		title: e.data.title,
		slug: e.slug,
		category: e.data.category,
		categoryId: e.data.categoryId ?? 0,
		articleId: e.data.articleId ?? 0,
	}));

	const articleSection = document.createElement("article");
	articleSection.className = "prose w-full";
	// O campo content é adicionado em runtime pelo virtual module
	articleSection.innerHTML = (entry as typeof entry & { content: string }).content || "";

	setTitle(entry.data.title);
	const contentFormatted = contentFormatter(articleSection);

	return (
		<section className="grow p-10 flex h-full justify-between gap-6">
			<DocsScrollBullet />
			<div className="grow w-min">
				{contentFormatted.element}
				<Divider />
				<ArticleFooter collection={collectionData} articleId={entry.data.articleId ?? 0} categoryId={entry.data.categoryId ?? 0} directory="system" />
			</div>
			<OnThisPage list={contentFormatted.list} />
		</section>
	);
}
