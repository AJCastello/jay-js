// Imports estáticos dos virtual modules
// Adicionados ao top-level para evitar problemas com imports dinâmicos
import * as systemModule from "virtual:collections/system";
import * as uiModule from "virtual:collections/ui";

const collectionModules: Record<string, typeof systemModule> = {
	system: systemModule,
	ui: uiModule,
};

/**
 * Hook para obter o conteúdo de um artigo específico.
 *
 * MIGRADO: Este utilitário agora usa a nova Content Collections API
 * via virtual modules.
 *
 * @deprecated Considere usar os virtual modules diretamente para novos componentes:
 * import { getEntry } from 'virtual:collections/system';
 */
export function useContent<T>({ dir }: { dir: string; fileExt?: "md" | "mdx" | "js"; param?: string }) {
	return {
		dir,
		async get(slug: string): Promise<T> {
			const module = collectionModules[dir];

			if (!module) {
				throw new Error(`Unknown collection: ${dir}`);
			}

			const entry = module.getEntry(slug);

			if (!entry) {
				throw new Error(`Entry not found: ${dir}/${slug}`);
			}

			// Transforma CollectionEntry no formato antigo TArticle
			// O campo content é adicionado em runtime pelo virtual module
			const data = {
				title: entry.data.title,
				slug: entry.slug,
				content: (entry as typeof entry & { content: string }).content || "",
				category: entry.data.category,
				categoryId: entry.data.categoryId ?? 0,
				articleId: entry.data.articleId ?? 0,
				description: entry.data.description,
			};

			return data as T;
		},
	};
}
