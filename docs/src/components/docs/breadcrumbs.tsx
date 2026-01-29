import { navigate, getParams } from "@jay-js/system";

interface BreadcrumbItem {
	label: string;
	href?: string;
}

interface BreadcrumbsProps {
	section: string;
}

// Mapa de nomes amigáveis para as coleções
const collectionLabels: Record<string, string> = {
	system: "System",
	core: "Core",
	state: "State Management",
	router: "Router",
	forms: "Forms",
	i18n: "i18n",
	theme: "Theme",
	dataFetching: "Data Fetching",
	utilities: "Utilities",
	ui: "UI Components",
};

export function Breadcrumbs({ section }: BreadcrumbsProps) {
	const params = getParams();
	const slug = params.slug as string | undefined;

	const items: BreadcrumbItem[] = [
		{ label: "Home", href: "/" },
		{ label: "Docs", href: "/docs" },
	];

	if (section === "ui") {
		items.push({ label: "UI Components", href: "/docs/ui/overview" });
		if (slug && slug !== "overview") {
			const title = slug
				.split("-")
				.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
				.join(" ");
			items.push({ label: title });
		}
	} else {
		// System ou subcoleções
		items.push({ label: "System", href: "/docs/system" });

		// Se é uma subcoleção, adiciona ela também
		if (section !== "system" && collectionLabels[section]) {
			items.push({
				label: collectionLabels[section],
				href: `/docs/system/${section}/article/overview`
			});
		}

		if (slug) {
			// Convert slug to title (e.g., "state-overview" -> "State Overview")
			const title = slug
				.split("-")
				.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
				.join(" ");
			items.push({ label: title });
		}
	}

	return (
		<nav className="text-sm mb-4 flex items-center gap-2 text-base-content/60">
			{items.map((item, index) => (
				<>
					{index > 0 && (
						<span className="text-base-content/40">/</span>
					)}
					{item.href ? (
						<a
							href={item.href}
							className="hover:text-primary transition-colors no-underline"
							onclick={(e: MouseEvent) => {
								e.preventDefault();
								navigate(item.href!);
							}}
						>
							{item.label}
						</a>
					) : (
						<span className="text-base-content font-medium">{item.label}</span>
					)}
				</>
			))}
		</nav>
	);
}
