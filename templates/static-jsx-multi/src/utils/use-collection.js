/**
 * Wrapper for Content Collections API
 *
 * @example
 * const blogCollection = useCollection({ collection: 'blog' });
 * const posts = await blogCollection.get();
 */
export function useCollection({ collection }) {
	return {
		collection,
		async get() {
			const module = await import(`virtual:collections/${collection}`);
			return module.getCollection();
		},
		async getFiltered(filter) {
			const module = await import(`virtual:collections/${collection}`);
			return module.getCollection({ filter });
		},
	};
}

/**
 * @deprecated Use `useCollection` with the `collection` parameter instead.
 */
export function useCollectionLegacy({ dir, metadata }) {
	console.warn("[jay-js/static] useCollectionLegacy is deprecated. Use useCollection instead.");
	return {
		dir,
		metadata,
		async get() {
			const filePath = `../content/${this.dir}.collection.js`;
			const data = await import(/* @vite-ignore */ filePath);
			return data.default;
		},
	};
}
