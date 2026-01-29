/**
 * Wrapper for Content Collections API - Single Entry Access
 *
 * @example
 * const content = useContent({ collection: 'blog' });
 * const post = await content.get('hello-world');
 */
export function useContent({ collection }) {
	return {
		collection,
		async get(slug) {
			const module = await import(`virtual:collections/${collection}`);
			return module.getEntry(slug);
		},
	};
}

/**
 * @deprecated Use `useContent` with the `collection` parameter instead.
 */
export function useContentLegacy({ dir, param, fileExt }) {
	console.warn("[jay-js/static] useContentLegacy is deprecated. Use useContent instead.");
	return {
		dir,
		fileExt,
		param,
		async get(slug) {
			const filePath = `../content/${this.dir}/${slug}.${this.fileExt}`;
			const data = await import(/* @vite-ignore */ filePath);
			return data.default;
		},
	};
}
