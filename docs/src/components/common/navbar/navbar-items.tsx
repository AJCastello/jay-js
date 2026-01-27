import { Logo } from "../logo";
import type { MenuItem } from "../shared/menu-items";
import { NavigationLink } from "../shared/navigation-link";

export function NavBarLogo() {
	return (
		<a href="/" className="no-underline">
			<p className="flex items-center space-x-2 text-xl">
				<Logo className="w-12" />
			</p>
		</a>
	);
}

export function NavBarMenuItem(item: MenuItem) {
	return <NavigationLink {...item} className="font-medium btn btn-ghost hover:text-primary hover:bg-transparent" />
}
