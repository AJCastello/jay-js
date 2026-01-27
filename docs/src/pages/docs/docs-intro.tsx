import { navigate } from "@jay-js/system";
import { DocsFooter } from "../../components/footer/docs-footer";
import { DocsNavBar } from "../../components/navbar/docs-nav-bar";
import { Badge, Button, Card, CardBody } from "../../components/ui";

interface PackageCardProps {
	title: string;
	description: string;
	icon: string;
	features: string[];
	href: string;
	badge?: string;
	gradient: string;
}

function PackageCard({ title, description, icon, features, href, badge, gradient }: PackageCardProps) {
	return (
		<Card
			className="group relative overflow-hidden border border-base-300 bg-base-100 hover:border-primary/50 hover:shadow-2xl transition-all duration-500 cursor-pointer"
			onClick={() => navigate(href)}
		>
			{/* Gradient overlay */}
			<div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 ${gradient}`} />

			<CardBody className="relative z-10 p-8">
				{/* Header */}
				<div className="flex items-center justify-between mb-6">
					<div className="flex items-center gap-4">
						<span className="text-5xl">{icon}</span>
						<div>
							<h3 className="text-2xl font-bold text-base-content group-hover:text-primary transition-colors">
								{title}
							</h3>
							{badge && (
								<Badge className="badge-primary badge-sm mt-1">{badge}</Badge>
							)}
						</div>
					</div>
					<div className="text-base-content/30 group-hover:text-primary group-hover:translate-x-2 transition-all duration-300">
						<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
						</svg>
					</div>
				</div>

				{/* Description */}
				<p className="text-base-content/70 mb-6 leading-relaxed">
					{description}
				</p>

				{/* Features */}
				<div className="flex flex-wrap gap-2">
					{features.map((feature) => (
						<span
							key={feature}
							className="px-3 py-1 text-xs font-medium bg-base-200 text-base-content/70 rounded-full group-hover:bg-primary/10 group-hover:text-primary transition-colors"
						>
							{feature}
						</span>
					))}
				</div>
			</CardBody>
		</Card>
	);
}

function FeatureItem({ icon, title, description }: { icon: string; title: string; description: string }) {
	return (
		<div className="flex items-start gap-4 p-4 rounded-xl hover:bg-base-200/50 transition-colors">
			<span className="text-3xl">{icon}</span>
			<div>
				<h4 className="font-semibold text-base-content mb-1">{title}</h4>
				<p className="text-sm text-base-content/60">{description}</p>
			</div>
		</div>
	);
}

export function DocsIntro() {
	const packages: PackageCardProps[] = [
		{
			title: "System",
			description: "The core framework powering your web applications. Build reactive, performant apps with our comprehensive toolset for state management, routing, forms, internationalization, and data fetching.",
			icon: "⚡",
			features: ["JSX Runtime", "State Management", "Router", "Forms", "i18n", "Query & Mutation", "Theme", "Lazy Loading"],
			href: "/docs/system",
			badge: "@jay-js/system",
			gradient: "bg-linear-to-br from-blue-500 to-purple-600",
		},
		{
			title: "UI Components",
			description: "A comprehensive library of 60+ beautifully crafted, accessible UI components. Built with Tailwind CSS and daisyUI, install only what you need via our CLI.",
			icon: "🎨",
			features: ["60+ Components", "Tailwind CSS", "daisyUI", "CLI Install", "Accessible", "Customizable"],
			href: "/docs/ui/overview",
			badge: "@jay-js/ui",
			gradient: "bg-linear-to-br from-pink-500 to-orange-500",
		},
	];

	const features = [
		{
			icon: "🚀",
			title: "Zero Dependencies",
			description: "Lightweight core with no external runtime dependencies",
		},
		{
			icon: "📘",
			title: "TypeScript First",
			description: "Full type safety with excellent IDE integration",
		},
		{
			icon: "⚛️",
			title: "Reactive State",
			description: "Fine-grained reactivity without virtual DOM overhead",
		},
		{
			icon: "🎯",
			title: "Direct DOM Access",
			description: "Work with the real DOM when you need to",
		},
	];

	return (
		<section className="min-h-screen flex flex-col bg-base-100">
			<DocsNavBar />

			<main className="grow">
				{/* Hero Section */}
				<div className="relative overflow-hidden">
					{/* Background decoration */}
					<div className="absolute inset-0 bg-linear-to-b from-primary/5 to-transparent pointer-events-none" />
					<div className="absolute top-20 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
					<div className="absolute top-40 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

					<div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 relative z-10">
						{/* Main heading */}
						<div className="text-center max-w-4xl mx-auto mb-16">
							<h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-base-content mb-6 leading-tight">
								Build Modern Web Apps with{" "}
								<span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary">
									Jay JS
								</span>
							</h1>
							<p className="text-lg sm:text-xl text-base-content/70 max-w-2xl mx-auto mb-8 leading-relaxed">
								A high-performance JavaScript framework designed for freedom and flexibility.
								Create dynamic, reactive web applications with TypeScript-first tooling.
							</p>

							{/* CTA Buttons */}
							<div className="flex flex-wrap items-center justify-center gap-4">
								<Button
									className="btn-primary btn-lg gap-2"
									onClick={() => navigate("/docs/system/getting-started")}
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
										<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
									</svg>
									Get Started
								</Button>
								<Button
									className="btn-ghost btn-lg gap-2"
									onClick={() => window.open("https://github.com/AJCastello/jay-js", "_blank")}
								>
									<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
										<path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
									</svg>
									View on GitHub
								</Button>
							</div>

							{/* Badges */}
							<div className="flex flex-wrap items-center justify-center gap-3 mt-8">
								<img src="https://img.shields.io/npm/v/@jay-js/system?color=blue&label=version" alt="Version" className="h-5" />
								<img src="https://img.shields.io/npm/dm/@jay-js/system?color=green" alt="Downloads" className="h-5" />
								<img src="https://img.shields.io/github/license/AJCastello/jay-js?color=purple" alt="License" className="h-5" />
							</div>
						</div>
					</div>
				</div>

				{/* Packages Section */}
				<div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
					<div className="text-center mb-12">
						<h2 className="text-3xl font-bold text-base-content mb-4">
							Explore the Ecosystem
						</h2>
						<p className="text-base-content/60 max-w-2xl mx-auto">
							Two powerful packages working together to accelerate your development
						</p>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-20">
						{packages.map((pkg) => (
							<PackageCard key={pkg.title} {...pkg} />
						))}
					</div>
				</div>

				{/* Features Section */}
				<div className="bg-base-200/30 py-16">
					<div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
						<div className="text-center mb-12">
							<h2 className="text-3xl font-bold text-base-content mb-4">
								Why Choose Jay JS?
							</h2>
							<p className="text-base-content/60 max-w-2xl mx-auto">
								Built for developers who value performance, simplicity, and control
							</p>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
							{features.map((feature) => (
								<FeatureItem key={feature.title} {...feature} />
							))}
						</div>
					</div>
				</div>

				{/* CTA Section */}
				<div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
					<div className="text-center">
						<h2 className="text-3xl font-bold text-base-content mb-4">
							Ready to Get Started?
						</h2>
						<p className="text-base-content/60 max-w-xl mx-auto mb-8">
							Jump into the documentation and start building your next project with Jay JS
						</p>
						<div className="flex flex-wrap items-center justify-center gap-4">
							<Button
								className="btn-primary"
								onClick={() => navigate("/docs/system/getting-started")}
							>
								Read the Docs
							</Button>
							<Button
								className="btn-outline"
								onClick={() => navigate("/docs/system")}
							>
								Explore System Modules
							</Button>
						</div>
					</div>
				</div>
			</main>

			<DocsFooter />
		</section>
	);
}
