/**
 * Content Collections Configuration
 *
 * This file defines the content collections for your static site.
 */
import { defineCollection, z } from "@AJCastello/jay-js-static";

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
