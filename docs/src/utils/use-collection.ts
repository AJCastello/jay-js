// Imports estáticos dos virtual modules
// Adicionados ao top-level para evitar problemas com imports dinâmicos
import * as systemModule from "virtual:collections/system";
import * as uiModule from "virtual:collections/ui";

const collectionModules: Record<string, typeof systemModule> = {
	system: systemModule,
	ui: uiModule,
};

/**
 * Hook para obter dados de uma coleção.
 *
 * MIGRADO: Este utilitário agora usa a nova Content Collections API
 * via virtual modules.
 *
 * @deprecated Considere usar os virtual modules diretamente para novos componentes:
 * import { getCollection } from 'virtual:collections/system';
 */
export function useCollection<T>({ dir }: { dir: string; metadata?: Array<string> }) {
	return {
		dir,
		async get(): Promise<T> {
			const module = collectionModules[dir];

			if (!module) {
				throw new Error(`Unknown collection: ${dir}`);
			}

			const entries = module.getCollection();

			// Transforma CollectionEntry[] no formato antigo TCollection
			// O campo content é adicionado em runtime pelo virtual module
			const data = entries.map((entry) => ({
				title: entry.data.title,
				slug: entry.slug,
				content: (entry as typeof entry & { content: string }).content || "",
				category: entry.data.category,
				categoryId: entry.data.categoryId ?? 0,
				articleId: entry.data.articleId ?? 0,
				description: entry.data.description,
			}));

			return data as T;
		},
	};
}
