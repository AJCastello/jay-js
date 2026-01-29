/**
 * Wrapper for Content Collections API
 *
 * @example
 * const blogCollection = useCollection<BlogPost[]>({ collection: 'blog' });
 * const posts = await blogCollection.get();
 */
export function useCollection<T>({ collection }: { collection: string }) {
	return {
		collection,
		async get(): Promise<T> {
			const module = await import(`virtual:collections/${collection}`);
			return module.getCollection();
		},
		async getFiltered(filter: (item: any) => boolean): Promise<T> {
			const module = await import(`virtual:collections/${collection}`);
			return module.getCollection({ filter });
		},
	};
}

/**
 * @deprecated Use `useCollection` with the `collection` parameter instead.
 */
export function useCollectionLegacy<T>({ dir, metadata }: { dir: string; metadata: Array<string> }) {
	console.warn("[jay-js/static] useCollectionLegacy is deprecated. Use useCollection instead.");
	return {
		dir,
		metadata,
		async get(): Promise<T> {
			const filePath = `../content/${this.dir}.collection.js`;
			const data = await import(/* @vite-ignore */ filePath);
			return data.default;
		},
	};
}
