import { intl } from "../../../locales";
import { legalItems, navigationItems, socialItems } from "../shared/menu-items";
import { FooterLegalItem, FooterLogo, FooterNavItem, FooterSocialItem } from "./footer-items";

export function Footer() {
	const footerNavItems = [
		...navigationItems,
		{
			label: intl("Community"),
			href: "/#community",
			scrollTo: "#community",
		},
		{
			label: intl("Blog"),
			href: "/blog",
		},
		{
			label: intl("About"),
			href: "/about",
		},
	];

	const resourceItems = [
		{
			label: intl("Getting Started"),
			href: "/#getting-started",
			scrollTo: "#getting-started",
		},
		{
			label: intl("API Reference"),
			href: "/docs/api",
		},
		{
			label: intl("Tutorials"),
			href: "/docs/tutorials",
		},
		{
			label: intl("Examples"),
			href: "/docs/examples",
		},
		{
			label: intl("CLI Tools"),
			href: "/docs/cli",
		},
	];

	return (
		<footer className="container p-8 mx-auto xl:px-0">
			<div className="grid grid-cols-1 gap-10 pt-10 mx-auto mt-5 border-t border-base-300 lg:grid-cols-5">
				<div className="lg:col-span-2">
					<div><FooterLogo /></div>
					<p className="max-w-md mt-4">
						{intl(
							"Jay JS is a lightweight and intuitive JavaScript framework for building modern web applications with minimal overhead. Build faster with a framework designed for simplicity and performance.",
						)}
					</p>
				</div>
				<div>
					<p className="font-semibold mb-3">{intl("Navigation")}</p>
					<div className="flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0">
						{footerNavItems.map((item) => <FooterNavItem item={item} />)}
					</div>
				</div>
				<div>
					<p className="font-semibold mb-3">{intl("Resources")}</p>
					<div className="flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0">
						{resourceItems.map((item) => <FooterNavItem item={item} />)}
					</div>
				</div>
				<div>
					<p className="font-semibold mb-3">{intl("Connect")}</p>
					<div className="flex mt-2 mb-5">
						{socialItems.map((item) => <FooterSocialItem {...item} />)}
					</div>
					<p className="font-semibold mb-3">{intl("Legal")}</p>
					<div className="flex flex-wrap w-full -mt-2 -ml-3 lg:ml-0">
						{legalItems.map((item) => <FooterLegalItem item={item} />)}
					</div>
				</div>
			</div>
			<div className="my-10 text-sm text-center opacity-50">
				{`Copyright © ${new Date().getFullYear()}. ${intl("All rights reserved.")} `}
				<a
					href="https://github.com/jay-js/jay-js"
					target="_blank"
					className="hover:text-primary"
				>
					Jay JS
				</a>
			</div>
		</footer>
	);
}
