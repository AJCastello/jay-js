/// <reference types="vite/client" />

/**
 * Virtual Collections Types
 *
 * Define o tipo para os virtual modules de coleções.
 * Cada coleção exporta getCollection, getEntry, etc.
 */
declare module "virtual:collections/system" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string; // HTML renderizado
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/ui" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string; // HTML renderizado
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/core" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/state" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/router" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/forms" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/i18n" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/theme" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/dataFetching" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}

declare module "virtual:collections/utilities" {
	interface ArticleData {
		articleId: number;
		title: string;
		slug?: string;
		category: string;
		categoryId: number;
		description?: string;
	}

	interface Entry {
		id: string;
		slug: string;
		filePath: string;
		data: ArticleData;
		body: string;
		content: string;
	}

	export const entries: Entry[];
	export function getCollection(filter?: (entry: Entry) => boolean): Entry[];
	export function getEntry(slug: string): Entry | undefined;
	export function hasEntry(slug: string): boolean;
	export function getAllSlugs(): string[];
	export function getCount(): number;
}
