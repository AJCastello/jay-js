import { IconCheckCircleDuotone } from "../icons";

export function WhyJayJS() {
	const reasonsList = [
		{
			title: "Performance Focused",
			description: "Built with performance in mind, JayJS avoids unnecessary abstractions and optimizes for speed.",
		},
		{
			title: "Developer-Friendly",
			description: "Designed to be intuitive for JavaScript developers with a gentle learning curve.",
		},
		{
			title: "Production Ready",
			description: "Stable API and thoroughly tested components ready for your production applications.",
		},
		{
			title: "Vanilla First",
			description: "Leverage your existing JavaScript knowledge without learning a completely new paradigm.",
		},
	];

	return (
		<section className="container py-20 mx-auto bg-base-200">
			<div className="flex flex-wrap items-center">
				<div className="w-full lg:w-1/2 p-6">
					<p className="text-sm font-bold tracking-wider text-primary uppercase">Why Choose JayJS</p>
					<h2 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">
						Modern Web Development, Simplified
					</h2>
					<p className="mt-4 text-lg opacity-80">
						JayJS strikes the perfect balance between simplicity and capability, letting you build complex
						applications without complex tooling.
					</p>
					<div className="mt-8 space-y-4">
						{reasonsList.map(({ title, description }) => (
							<div className="flex">
								<div className="flex-shrink-0 mt-1">
									<IconCheckCircleDuotone className="w-5 h-5 text-primary" />
								</div>
								<div className="ml-4">
									<h3 className="text-lg font-medium">{title}</h3>
									<p className="mt-1 opacity-80">{description}</p>
								</div>
							</div>
						))}
					</div>
				</div>
				<div className="w-full lg:w-1/2 p-6">
					<div className="p-6 bg-base-100 rounded-lg shadow-lg border border-base-300">
						<h3 className="text-xl font-bold mb-4">Compared to Other Frameworks</h3>
						<table className="w-full">
							<thead>
								<tr className="border-b border-base-300">
									<th className="py-2 text-left">Feature</th>
									<th className="py-2 text-center">JayJS</th>
									<th className="py-2 text-center">Others</th>
								</tr>
							</thead>
							<tbody>
								<tr className="border-b border-base-300">
									<td className="py-2">Bundle Size</td>
									<td className="py-2 text-center text-success">Small</td>
									<td className="py-2 text-center">Larger</td>
								</tr>
								<tr className="border-b border-base-300">
									<td className="py-2">Learning Curve</td>
									<td className="py-2 text-center text-success">Gentle</td>
									<td className="py-2 text-center">Steep</td>
								</tr>
								<tr className="border-b border-base-300">
									<td className="py-2">Boilerplate</td>
									<td className="py-2 text-center text-success">Minimal</td>
									<td className="py-2 text-center">Extensive</td>
								</tr>
								<tr className="border-b border-base-300">
									<td className="py-2">Setup Time</td>
									<td className="py-2 text-center text-success">Minutes</td>
									<td className="py-2 text-center">Hours</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</section>
	);
}
