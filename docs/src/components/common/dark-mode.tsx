import { setTheme } from "@jay-js/system";
import { IconMoonDuotone } from "../icons/duotone/moon";
import { IconSunDuotone } from "../icons/duotone/sun";

export function DarkModeToggle() {
	const initialIsDark = document.documentElement.dataset.theme === "dark";
	const currentIcon = initialIsDark
		? IconMoonDuotone({ className: "text-primary text-xl" })
		: IconSunDuotone({ className: "text-primary text-xl" });
	
	const iconWrapper = document.createElement('div');
	iconWrapper.appendChild(currentIcon);

	function handleThemeChange() {
		const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
		setTheme(theme);
		// swap icon
		const newIcon =
			theme === "dark"
				? IconMoonDuotone({ className: "text-primary text-xl" })
				: IconSunDuotone({ className: "text-primary text-xl" });
		iconWrapper.replaceChildren(newIcon);
	}

	const button = document.createElement('button');
	button.className = 'btn btn-ghost btn-circle btn-sm';
	button.appendChild(iconWrapper);
	button.onclick = handleThemeChange;

	const container = document.createElement('div');
	container.className = 'flex flex-row items-center justify-center ml-2 sm:ml-3';
	container.appendChild(button);

	return container;
}
