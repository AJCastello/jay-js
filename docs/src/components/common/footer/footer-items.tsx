import { navigate } from "@jay-js/system";
import { IconDiscordLogoDuotone, IconGithubLogoDuotone, IconPackageDuotone, IconTwitterLogoDuotone } from "../../icons";
import { Logo } from "../logo";
import type { MenuItem } from "../shared/menu-items";
import { NavigationLink } from "../shared/navigation-link";

export function FooterLogo() {
	return (
		<a className="flex items-center space-x-2 text-2xl font-medium no-underline" href="/">
			<Logo className="w-8" />
		</a>
	);
}

export function FooterNavItem({item}: {item: MenuItem}) {
	return <NavigationLink {...item} className="w-full px-4 py-2 rounded-md focus:outline-none text-xs" />
}

export function FooterLegalItem({item}: {item: MenuItem}) {
	const { label, href } = item;

	function handleClick(e: Event) {
		e.preventDefault();
		navigate(href);
	}

	return (
		<a
			className="w-full px-4 py-2 rounded-md focus:outline-none no-underline text-xs"
			href={href}
			onclick={handleClick}
		>
			{label}
		</a>
	);
}

const socialIconMap: Record<string, (o?: any) => any> = {
	"ph-duotone ph-github-logo": IconGithubLogoDuotone,
	"ph-duotone ph-twitter-logo": IconTwitterLogoDuotone,
	"ph-duotone ph-discord-logo": IconDiscordLogoDuotone,
	"ph-duotone ph-package": IconPackageDuotone,
};

export function FooterSocialItem({ href, icon }: { label: string; href: string; icon: string }) {
	const IconComponent = socialIconMap[icon] || IconGithubLogoDuotone;
	return (
		<a
			href={href}
			target="_blank"
			rel="noopener"
			role="button"
			className="btn btn-circle btn-ghost no-underline"
		>
			<IconComponent className="text-2xl" />
		</a>
	);
}
