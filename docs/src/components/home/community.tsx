import { IconDiscordLogoDuotone, IconGithubLogoDuotone, IconTwitterLogoDuotone } from "../icons";

export function Community() {
	const communityLinks = [
		{
			title: "GitHub",
			description: "Star the repository, submit issues, and contribute code",
			icon: IconGithubLogoDuotone,
			url: "https://github.com/jay-js/jay-js",
			linkText: "Visit GitHub",
		},
		{
			title: "Discord",
			description: "Join our community for discussions and help",
			icon: IconDiscordLogoDuotone,
			url: "https://discord.gg/jayjs",
			linkText: "Join Discord",
		},
		{
			title: "Twitter",
			description: "Follow us for news and updates",
			icon: IconTwitterLogoDuotone,
			url: "https://twitter.com/jay_js_dev",
			linkText: "Follow @jay_js_dev",
		},
	];

	return (
		<section className="container py-20 mx-auto bg-base-100">
			<div className="text-center mb-16">
				<p className="text-sm font-bold tracking-wider text-primary uppercase">Community</p>
				<h2 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">Join the JayJS Community</h2>
				<p className="max-w-2xl mx-auto mt-4 text-lg opacity-80">
					Connect with other developers, get help, and stay updated with the latest developments.
				</p>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				{communityLinks.map(({ title, description, icon: IconComponent, url, linkText }) => (
					<div className="border border-base-300 rounded-lg shadow-sm p-6 text-center transition-all duration-200 hover:shadow-md hover:border-primary/50">
						<div className="inline-flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-primary/10 text-primary mb-4">
							<IconComponent className="text-3xl" />
						</div>
						<h3 className="text-xl font-bold mb-2">{title}</h3>
						<p className="mb-4 opacity-80">{description}</p>
						<a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
							{linkText}
						</a>
					</div>
				))}
			</div>
			<div className="mt-16 p-6 bg-base-200 rounded-lg border border-base-300 text-center">
				<h3 className="text-xl font-bold mb-2">Weekly Office Hours</h3>
				<p className="mb-4">
					Join our weekly live sessions where the team answers your questions and discusses the latest features.
				</p>
				<div className="flex flex-wrap justify-center gap-4">
					<a href="/community/events" className="btn btn-primary btn-sm">
						View Schedule
					</a>
					<a href="/community/previous-sessions" className="btn btn-outline btn-sm">
						Watch Previous Sessions
					</a>
				</div>
			</div>
		</section>
	);
}
