import { getEntry } from "@jay-js/static";

/**
 * Hook para obter o conteúdo de um artigo específico.
 *
 * MIGRADO: Este utilitário agora usa a nova Content Collections API
 * (getEntry) em vez de imports dinâmicos de arquivos .md.
 *
 * @deprecated Considere usar getEntry() diretamente para novos componentes.
 */
export function useContent<T>({ dir, param, fileExt }: { dir: string; fileExt: "md" | "mdx" | "js"; param: string }) {
	return {
		dir,
		fileExt,
		param,
		async get(slug: string): Promise<T> {
			// Usa a nova API de Content Collections
			const entry = await getEntry(dir as "system" | "ui", slug);

			if (!entry) {
				throw new Error(`Entry not found: ${dir}/${slug}`);
			}

			// Transforma CollectionEntry no formato antigo TArticle
			const data = {
				title: entry.data.title,
				slug: entry.slug,
				content: entry.content || "",
				category: entry.data.category,
				categoryId: entry.data.categoryId ?? 0,
				articleId: entry.data.articleId ?? 0,
				description: entry.data.description,
			};

			return data as T;
		},
	};
}
