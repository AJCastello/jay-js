/**
 * Wrapper for Content Collections API - Single Entry Access
 *
 * @example
 * const content = useContent<BlogPost>({ collection: 'blog' });
 * const post = await content.get('hello-world');
 */
export function useContent<T>({ collection }: { collection: string }) {
	return {
		collection,
		async get(slug: string): Promise<T | undefined> {
			const module = await import(`virtual:collections/${collection}`);
			return module.getEntry(slug);
		},
	};
}

/**
 * @deprecated Use `useContent` with the `collection` parameter instead.
 */
export function useContentLegacy<T>({
	dir,
	param,
	fileExt,
}: { dir: string; fileExt: "md" | "mdx" | "js"; param: string }) {
	console.warn("[jay-js/static] useContentLegacy is deprecated. Use useContent instead.");
	return {
		dir,
		fileExt,
		param,
		async get(slug: string): Promise<T> {
			const filePath = `../content/${this.dir}/${slug}.${this.fileExt}`;
			const data = await import(/* @vite-ignore */ filePath);
			return data.default;
		},
	};
}
