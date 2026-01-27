import { IconArrowRightDuotone, IconStarDuotone } from "../icons";

export function CallToAction() {
	return (
		<section className="container py-20 mx-auto">
			<div className="bg-gradient-to-r from-primary to-accent text-primary-content rounded-xl shadow-xl p-12 text-center">
				<h2 className="text-4xl font-bold mb-4">Ready to Build Something Amazing?</h2>
				<p className="text-xl max-w-2xl mx-auto mb-8 opacity-90">
					Get started with JayJS today and experience the perfect balance of simplicity, flexibility, and
					performance.
				</p>
				<div className="flex flex-wrap justify-center gap-4">
					<a href="/docs/getting-started" className="btn bg-white text-primary hover:bg-base-200 border-none">
						Get Started
						<IconArrowRightDuotone className="ml-2" />
					</a>
					<a
						href="https://github.com/jay-js/jay-js"
						target="_blank"
						rel="noopener noreferrer"
						className="btn btn-outline border-white text-white hover:bg-white hover:text-primary"
					>
						Star on GitHub
						<IconStarDuotone className="ml-2" />
					</a>
				</div>
			</div>
		</section>
	);
}
