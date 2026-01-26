import type { Command } from "commander";
import { ui } from "../action/ui-action.js";

export function registerUiCommand(program: Command) {
	const uiCmd = program.command("ui").description("Manage UI components");

	uiCmd
		.command("add")
		.description("Add UI component(s) to your project")
		.argument(
			"<components...>",
			"Component name(s) to add (e.g., card, modal, button)",
		)
		.option(
			"--with-optional",
			"Include optional sub-components (default: false)",
		)
		.option(
			"--components-only",
			"Install only components, skip handlers and utilities",
		)
		.option("--dry-run", "Show what would be installed without installing")
		.option("--no-tree", "Hide dependency tree visualization")
		.action(
			async (
				components: string[],
				options: {
					withOptional?: boolean;
					componentsOnly?: boolean;
					dryRun?: boolean;
					tree?: boolean;
				},
			) => {
				await ui(components, {
					includeOptional: options.withOptional || false,
					componentsOnly: options.componentsOnly || false,
					dryRun: options.dryRun || false,
					showTree: options.tree !== false, // true por padrão
				});
			},
		);
}
