import { groupByCategory } from "../../utils/group-by-category";
import { MenuGroup } from "../docs/menu-group";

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

interface CollectionSideMenuProps {
	collection: string;
}

export function CollectionSideMenu({ collection }: CollectionSideMenuProps) {
	const module = collectionModules[collection];

	if (!module) {
		return (
			<aside className="p-4 w-64 min-w-64">
				<p className="text-error">Coleção não encontrada: {collection}</p>
			</aside>
		);
	}

	const entries = module.getCollection();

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
			{menuItems.map((item) => <MenuGroup item={item} dir={collection} />)}
		</aside>
	);
}
