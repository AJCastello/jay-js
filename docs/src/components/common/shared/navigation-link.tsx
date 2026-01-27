import { navigate } from "@jay-js/system";
import type { MenuItem } from "./menu-items";

export function NavigationLink({
	label,
	href,
	scrollTo,
	className = "",
}: MenuItem & {
	className?: string;
}) {
	function handleNavigate(e: MouseEvent) {
		const url = location.pathname;
		if (scrollTo) {
			e.preventDefault();
			if (url !== "/") {
				navigate(`/${scrollTo || ""}`);
				return;
			}
			const target = document.querySelector(scrollTo);
			if (target) {
				target.scrollIntoView({ behavior: "smooth" });
			}
			return;
		}

		if (!href.startsWith("http")) {
			e.preventDefault();
			navigate(href);
		}
	}

	return (
		<a
			className={`no-underline ${className}`}
			href={href}
			onclick={handleNavigate}
		>
			{label}
		</a>
	);
}
