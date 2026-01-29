/**
 * Content Collections Configuration
 *
 * Define todas as coleções de conteúdo usadas no projeto de documentação.
 * Cada coleção define um diretório e um schema Zod para validação de frontmatter.
 */
import { defineCollection } from "@jay-js/static";
import { z } from "zod";

/**
 * Schema compartilhado para artigos de documentação.
 * Usado tanto para 'system' quanto para 'ui'.
 */
const articleSchema = z.object({
	/** Identificador único do artigo dentro da categoria */
	articleId: z.number().default(0),

	/** Título do artigo exibido na UI */
	title: z.string(),

	/** Slug para URL (gerado automaticamente se não fornecido) */
	slug: z.string().optional(),

	/** Nome da categoria pai */
	category: z.string(),

	/** Identificador numérico da categoria para ordenação */
	categoryId: z.number().default(0),

	/** Descrição opcional para SEO e previews */
	description: z.string().optional(),
});

/**
 * Coleção 'system' - Documentação do @jay-js/system
 * Contém artigos sobre JSX runtime, state, router, forms, i18n, etc.
 */
export const system = defineCollection({
	directory: "src/content/system",
	schema: articleSchema,
});

/**
 * Coleção 'ui' - Documentação do @jay-js/ui
 * Contém artigos sobre componentes UI, instalação, uso, etc.
 */
export const ui = defineCollection({
	directory: "src/content/ui",
	schema: articleSchema,
});

/**
 * Exporta todas as coleções para uso no vite plugin.
 */
export const collections = {
	system,
	ui,
};
