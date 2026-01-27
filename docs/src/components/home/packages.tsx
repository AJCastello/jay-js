import {
	IconArrowRightDuotone,
	IconCheckCircleDuotone,
	IconGearDuotone,
	IconPaletteDuotone,
} from "../icons";

export function Packages() {
	const packagesList = [
		{
			name: "system",
			description: "Core framework with JSX runtime, state management, routing, forms, i18n and data fetching",
			features: ["JSX Runtime", "State Management", "Client-side Routing", "Form Handling", "i18n Support", "Query & Mutation"],
			icon: IconGearDuotone,
			href: "/docs/system",
		},
		{
			name: "ui",
			description: "60+ pre-built UI components using Tailwind CSS and daisyUI, installed via CLI",
			features: ["60+ Components", "CLI Installation", "Full Customization", "Tailwind CSS", "daisyUI Integration"],
			icon: IconPaletteDuotone,
			href: "/docs/ui/overview",
		},
	];

	return (
		<section className="container py-20 mx-auto">
			<div className="text-center mb-16">
				<p className="text-sm font-bold tracking-wider text-primary uppercase">Packages</p>
				<h2 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">Modular By Design</h2>
				<p className="max-w-2xl mx-auto mt-4 text-lg opacity-80">
					Two powerful packages working together to accelerate your development.
				</p>
			</div>
			<div className="grid grid-cols-1 gap-8 md:grid-cols-2 max-w-4xl mx-auto">
				{packagesList.map(({ name, description, features, icon: IconComponent, href }) => (
					<div className="flex flex-col h-full border border-base-300 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/50 overflow-hidden">
						<div className="p-6 bg-base-200 flex items-center">
							<div className="flex items-center justify-center w-12 h-12 rounded-md bg-primary text-primary-content">
								<IconComponent className="text-2xl" />
							</div>
							<h3 className="ml-4 text-xl font-bold">@jay-js/{name}</h3>
						</div>
						<div className="p-6 grow">
							<p className="mb-4">{description}</p>
							<ul className="space-y-2">
								{features.map((feature) => (
									<li className="flex items-start">
										<IconCheckCircleDuotone className="w-5 h-5 mr-2 text-primary shrink-0 mt-0.5" />
										<p>{feature}</p>
									</li>
								))}
							</ul>
						</div>
						<div className="p-4 bg-base-200 mt-auto">
							<a href={href} className="text-primary font-medium hover:underline flex items-center">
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
