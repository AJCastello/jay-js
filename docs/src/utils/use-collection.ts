import { getCollection } from "@jay-js/static";

/**
 * Hook para obter dados de uma coleção.
 *
 * MIGRADO: Este utilitário agora usa a nova Content Collections API
 * em vez dos arquivos .collection.js gerados.
 *
 * @deprecated Considere usar getCollection() diretamente para novos componentes.
 */
export function useCollection<T>({ dir, metadata }: { dir: string; metadata: Array<string> }) {
	return {
		dir,
		metadata,
		async get(): Promise<T> {
			// Usa a nova API de Content Collections
			const entries = await getCollection(dir as "system" | "ui");

			// Transforma CollectionEntry[] no formato antigo TCollection
			const data = entries.map(entry => ({
				title: entry.data.title,
				slug: entry.slug,
				content: entry.content || "",
				category: entry.data.category,
				categoryId: entry.data.categoryId ?? 0,
				articleId: entry.data.articleId ?? 0,
				description: entry.data.description,
			}));

			return data as T;
		},
	};
}
