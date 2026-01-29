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
 * Usado para todas as coleções de documentação.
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

// ============================================
// Coleções System - Documentação do @jay-js/system
// ============================================

/**
 * Coleção raiz 'system' - Artigos na raiz da pasta system
 * Contém: overview, getting-started, api-reference
 */
export const system = defineCollection({
	directory: "src/content/system",
	schema: articleSchema,
});

/**
 * Coleção 'core' - Fundamentos do Jay-JS
 * Contém: jsx-runtime, lifecycle, components
 */
export const core = defineCollection({
	directory: "src/content/system/core",
	schema: articleSchema,
});

/**
 * Coleção 'state' - State Management
 * Contém: state, signals, stores
 */
export const state = defineCollection({
	directory: "src/content/system/state",
	schema: articleSchema,
});

/**
 * Coleção 'router' - Navegação e Rotas
 * Contém: router, navigation, params
 */
export const router = defineCollection({
	directory: "src/content/system/router",
	schema: articleSchema,
});

/**
 * Coleção 'forms' - Formulários
 * Contém: form-handling, validation
 */
export const forms = defineCollection({
	directory: "src/content/system/forms",
	schema: articleSchema,
});

/**
 * Coleção 'i18n' - Internacionalização
 * Contém: i18n, translations
 */
export const i18n = defineCollection({
	directory: "src/content/system/i18n",
	schema: articleSchema,
});

/**
 * Coleção 'theme' - Temas e Estilos
 * Contém: theming, dark-mode
 */
export const theme = defineCollection({
	directory: "src/content/system/theme",
	schema: articleSchema,
});

/**
 * Coleção 'dataFetching' - Busca de Dados
 * Contém: queries, mutations, caching
 */
export const dataFetching = defineCollection({
	directory: "src/content/system/data-fetching",
	schema: articleSchema,
});

/**
 * Coleção 'utilities' - Utilitários
 * Contém: helpers, utils
 */
export const utilities = defineCollection({
	directory: "src/content/system/utilities",
	schema: articleSchema,
});

// ============================================
// Coleções UI - Documentação do @jay-js/ui
// ============================================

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
	// System root
	system,
	// System subcollections
	core,
	state,
	router,
	forms,
	i18n,
	theme,
	dataFetching,
	utilities,
	// UI
	ui,
};
