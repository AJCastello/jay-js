import {
	IconArrowRightDuotone,
	IconBracketsCurlyDuotone,
	IconCheckCircleDuotone,
	IconGearDuotone,
	IconPaletteDuotone,
} from "../icons";

export function Packages() {
	const packagesList = [
		{
			name: "system",
			description: "Core utilities for state management, routing, drag-and-drop, and lazy loading",
			features: ["State management", "Client-side routing", "Draggable elements", "Lazy-loaded modules"],
			icon: IconGearDuotone,
		},
		{
			name: "ui",
			description: "Flexible UI components that can be used with or without Tailwind CSS",
			features: ["Customizable components", "Headless or styled options", "DaisyUI integration", "Responsive design"],
			icon: IconPaletteDuotone,
		},
		{
			name: "jsx",
			description: "JSX runtime for writing declarative components with familiar syntax",
			features: ["JSX development", "Vite plugin", "TypeScript declarations", "Fragment support"],
			icon: IconBracketsCurlyDuotone,
		},
	];

	return (
		<section className="container py-20 mx-auto">
			<div className="text-center mb-16">
				<p className="text-sm font-bold tracking-wider text-primary uppercase">Packages</p>
				<h2 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">Modular By Design</h2>
				<p className="max-w-2xl mx-auto mt-4 text-lg opacity-80">
					Choose exactly what you need. JayJS is split into focused packages that can be used independently or
					together.
				</p>
			</div>
			<div className="grid grid-cols-1 gap-8 md:grid-cols-3">
				{packagesList.map(({ name, description, features, icon: IconComponent }) => (
					<div className="flex flex-col h-full border border-base-300 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/50 overflow-hidden">
						<div className="p-6 bg-base-200 flex items-center">
							<div className="flex items-center justify-center w-12 h-12 rounded-md bg-primary text-primary-content">
								<IconComponent className="text-2xl" />
							</div>
							<h3 className="ml-4 text-xl font-bold">@jay-js/{name}</h3>
						</div>
						<div className="p-6 flex-grow">
							<p className="mb-4">{description}</p>
							<ul className="space-y-2">
								{features.map((feature) => (
									<li className="flex items-start">
										<IconCheckCircleDuotone className="w-5 h-5 mr-2 text-primary flex-shrink-0 mt-0.5" />
										<p>{feature}</p>
									</li>
								))}
							</ul>
						</div>
						<div className="p-4 bg-base-200 mt-auto">
							<a href={`/docs/packages/${name}`} className="text-primary font-medium hover:underline flex items-center">
								View documentation
								<IconArrowRightDuotone className="ml-2 w-4 h-4" />
							</a>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
