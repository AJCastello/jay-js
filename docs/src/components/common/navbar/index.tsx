import { intl } from "../../../locales";
import { DarkModeToggle } from "../dark-mode";
import { LocaleSelector } from "../locale-selector";
import { navigationItems } from "../shared/menu-items";
import { NavBarLogo, NavBarMenuItem } from "./navbar-items";

export function NavBar() {
	return (
		<nav className="w-full container relative flex flex-wrap items-center justify-between p-8 mx-auto lg:justify-between xl:px-0">
			<div className="flex flex-wrap items-center justify-between w-full lg:w-auto">
				{NavBarLogo()}
			</div>
			<div className="hidden text-center md:flex grow items-center justify-center">
				{navigationItems.map(NavBarMenuItem)}
			</div>
			<div className="hidden mr-3 space-x-4 lg:flex nav__item">
				{LocaleSelector()}
				{DarkModeToggle()}
				<a
					className="btn btn-outline btn-sm no-underline"
					href="https://github.com/jay-js/jay-js"
					target="_blank"
					rel="noopener noreferrer"
				>
					{intl("GitHub")}
				</a>
				<a className="btn btn-primary btn-sm no-underline" href="/docs">
					{intl("Documentation")}
				</a>
			</div>
		</nav>
	);
}
