import { getParams } from "@jay-js/system";
import { OnThisPage } from "../../components/aside/on-this-page";
import { DocsScrollBullet } from "../../components/docs/docs-scroll-bullet";
import { ArticleFooter } from "../../components/footer/article-footer";
import { Divider } from "../../components/ui/divider";
import { contentFormatter } from "../../utils/content-formatter";
import { setTitle } from "../../utils/set-title";

// Imports de todos os virtual modules de coleções
import * as systemModule from "virtual:collections/system";
import * as coreModule from "virtual:collections/core";
import * as stateModule from "virtual:collections/state";
import * as routerModule from "virtual:collections/router";
import * as formsModule from "virtual:collections/forms";
import * as i18nModule from "virtual:collections/i18n";
import * as themeModule from "virtual:collections/theme";
import * as dataFetchingModule from "virtual:collections/dataFetching";
import * as utilitiesModule from "virtual:collections/utilities";
import * as uiModule from "virtual:collections/ui";

// Mapa de coleções disponíveis
const collectionModules: Record<string, typeof systemModule> = {
	system: systemModule,
	core: coreModule,
	state: stateModule,
	router: routerModule,
	forms: formsModule,
	i18n: i18nModule,
	theme: themeModule,
	dataFetching: dataFetchingModule,
	utilities: utilitiesModule,
	ui: uiModule,
};

/**
 * Componente genérico para exibir artigos de qualquer coleção.
 * Usa os parâmetros :collection e :slug da rota.
 */
export function ArticleCollection() {
	const { collection, slug } = getParams();

	const module = collectionModules[collection as string];

	if (!module) {
		return <div className="p-10">Coleção não encontrada: {collection}</div>;
	}

	// Busca o artigo pelo slug
	const entry = module.getEntry(slug as string);
	if (!entry) {
		return <div className="p-10">Artigo não encontrado: {collection}/{slug}</div>;
	}

	// Busca toda a coleção para o footer
	const entries = module.getCollection();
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
				<ArticleFooter
					collection={collectionData}
					articleId={entry.data.articleId ?? 0}
					categoryId={entry.data.categoryId ?? 0}
					directory={collection as string}
				/>
			</div>
			<OnThisPage list={contentFormatted.list} />
		</section>
	);
}
