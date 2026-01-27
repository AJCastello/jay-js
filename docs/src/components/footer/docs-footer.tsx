import jayjs from "/jayjs.svg";
import { IconDiscordLogoDuotone, IconGithubLogoDuotone } from "../icons";
// import { Logo } from "./Logo";
// import { SearchForm } from "./SearchForm";
// import { SelectLocation } from "./SelectLocation";

export function DocsFooter() {
	return (
		<footer className="bg-base-300/50">
			<div className="footer p-16 max-w-screen-xl w-full mx-auto">
				<nav>
					<img src={jayjs} alt="Jay JS Logo" className="w-8 h-8" />
				</nav>
				<nav>
					<p className="font-bold">Explore</p>
					<a href="/docs">Documentation</a>
					<a href="/docs/system">@jay-js/system</a>
					<a href="/docs/ui/overview">@jay-js/ui</a>
				</nav>
				<nav>
					<p className="font-bold">Community</p>
					<p>Join our community and get help with any questions you might have.</p>
					<a href="https://discord.gg/5u3f3f2">
						<IconDiscordLogoDuotone /> Join our Discord
					</a>
					<a href="https://github.com/jay-js/jay-js">
						<IconGithubLogoDuotone /> GitHub
					</a>
				</nav>
			</div>
		</footer>
	);
}
