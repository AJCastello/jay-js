import { navigate } from "@jay-js/system";
import { DocsNavBar } from "../../components/navbar/docs-nav-bar";
import { DocsFooter } from "../../components/footer/docs-footer";

interface ModuleCard {
	title: string;
	description: string;
	icon: string;
	collection: string; // Nome da coleção (usado na rota)
	color: string;
}

const modules: ModuleCard[] = [
	{
		title: "Core",
		description: "Fundamentos do Jay-JS: JSX runtime, lifecycle e componentes base.",
		icon: "🏗️",
		collection: "core",
		color: "from-blue-500 to-cyan-500"
	},
	{
		title: "State Management",
		description: "Reactive state with automatic dependency tracking, derived values, and effects.",
		icon: "🔄",
		collection: "state",
		color: "from-purple-500 to-pink-500"
	},
	{
		title: "Router",
		description: "Client-side routing with path parameters, nested routes, and guards.",
		icon: "🧭",
		collection: "router",
		color: "from-green-500 to-emerald-500"
	},
	{
		title: "Forms",
		description: "Form handling with Zod/Yup validation, field registration, and error tracking.",
		icon: "📝",
		collection: "forms",
		color: "from-orange-500 to-amber-500"
	},
	{
		title: "i18n",
		description: "Internationalization with dynamic locale switching and nested translations.",
		icon: "🌍",
		collection: "i18n",
		color: "from-teal-500 to-cyan-500"
	},
	{
		title: "Theme",
		description: "Theme management with dark mode support and dynamic theme switching.",
		icon: "🎨",
		collection: "theme",
		color: "from-red-500 to-rose-500"
	},
	{
		title: "Data Fetching",
		description: "Query and mutation utilities for data fetching with caching and invalidation.",
		icon: "📡",
		collection: "dataFetching",
		color: "from-indigo-500 to-violet-500"
	},
	{
		title: "Utilities",
		description: "DOM utilities, render helpers, and core utility functions.",
		icon: "🛠️",
		collection: "utilities",
		color: "from-gray-500 to-slate-500"
	}
];

function ModuleCardComponent({ module }: { module: ModuleCard }) {
	// Navega para a primeira página da coleção ou para um overview
	const handleClick = () => {
		// Navega para o primeiro artigo da coleção (geralmente overview)
		navigate(`/docs/system/${module.collection}/article/overview`);
	};

	return (
		<div
			className="group relative overflow-hidden rounded-xl bg-base-200 border border-base-300 p-6 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-primary/50"
			onclick={handleClick}
		>
			{/* Gradient overlay on hover */}
			<div className={`absolute inset-0 bg-linear-to-br ${module.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

			{/* Icon */}
			<div className="text-4xl mb-4">{module.icon}</div>

			{/* Title */}
			<h3 className="text-xl font-bold text-base-content mb-2 group-hover:text-primary transition-colors">
				{module.title}
			</h3>

			{/* Description */}
			<p className="text-base-content/70 text-sm leading-relaxed">
				{module.description}
			</p>

			{/* Arrow indicator */}
			<div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
				<svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
				</svg>
			</div>
		</div>
	);
}

export function SystemNavigation() {
	return (
		<section className="min-h-screen flex flex-col">
			<DocsNavBar />
			<div className="max-w-screen-xl w-full mx-auto pb-8 pt-20 px-4 grow">
				{/* Header */}
				<div className="text-center mb-12">
					<h1 className="text-4xl md:text-5xl font-bold text-base-content mb-4">
						<span className="bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
							@jay-js/system
						</span>
					</h1>
					<p className="text-lg text-base-content/70 max-w-2xl mx-auto">
						The core framework for Jay JS with JSX runtime, state management, routing, forms, i18n and more.
						Select a module to explore its documentation.
					</p>
				</div>

				{/* Modules Grid */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
					{modules.map((module) => (
						<ModuleCardComponent module={module} />
					))}
				</div>

				{/* Quick Links */}
				<div className="mt-12 text-center">
					<p className="text-base-content/60 mb-4">Looking for something specific?</p>
					<div className="flex flex-wrap justify-center gap-4">
						<a
							href="/docs/system/overview"
							className="link link-primary"
							onclick={(e: Event) => { e.preventDefault(); navigate("/docs/system/overview"); }}
						>
							📖 Overview
						</a>
						<a
							href="/docs/system/getting-started"
							className="link link-primary"
							onclick={(e: Event) => { e.preventDefault(); navigate("/docs/system/getting-started"); }}
						>
							🚀 Getting Started
						</a>
						<a
							href="/docs/system/api-reference"
							className="link link-primary"
							onclick={(e: Event) => { e.preventDefault(); navigate("/docs/system/api-reference"); }}
						>
							📚 API Reference
						</a>
					</div>
				</div>
			</div>
			<DocsFooter />
		</section>
	);
}
