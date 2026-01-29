/**
 * Content Collections Configuration
 *
 * This file defines the content collections for your static site.
 * Each collection specifies:
 * - directory: where the content files are located
 * - schema: Zod schema for frontmatter validation
 */
import { defineCollection, z } from "@AJCastello/jay-js-static";

/**
 * Blog Collection
 * Markdown files in ./src/content/blog/
 */
const blog = defineCollection({
	directory: "./src/content/blog",
	schema: z.object({
		slug: z.string(),
		title: z.string(),
		date: z.coerce.date(),
		description: z.string(),
		draft: z.boolean().default(false),
		tags: z.array(z.string()).default([]),
	}),
});

export default {
	collections: {
		blog,
	},
};
