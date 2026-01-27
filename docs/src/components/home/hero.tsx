import { IconArrowRightDuotone } from "../icons";

export function Hero() {
	return (
		<section className="container mx-auto py-24 flex flex-wrap items-center">
			<div className="flex items-center w-full lg:w-1/2">
				<div className="max-w-2xl">
					<p className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
						JayJS
					</p>
					<h2 className="text-3xl font-bold mt-2">Lightweight & Intuitive JavaScript Framework</h2>
					<p className="py-5 text-lg opacity-80">
						Build modern web applications with a framework that prioritizes simplicity and performance. JayJS
						combines the best of both worlds: intuitive APIs with minimal overhead.
					</p>
					<div className="flex flex-wrap gap-4 mt-4">
						<a href="/docs" className="btn btn-primary no-underline">
							Get Started
						</a>
						<a
							href="https://github.com/jay-js/jay-js"
							target="_blank"
							rel="noopener noreferrer"
							className="btn btn-outline no-underline"
						>
							GitHub
						</a>
					</div>
				</div>
			</div>
			<div className="flex items-center justify-center w-full lg:w-1/2 mt-10 lg:mt-0">
				<div className="rounded-lg bg-base-200 shadow-xl p-6 w-full max-w-lg">
					<pre className="language-bash">
						<code className="language-bash font-mono text-sm">
							{`# Install using your favorite package manager
npm install @jay-js/system @jay-js/ui

# or with JSX support
npm install @jay-js/system @jay-js/ui @jay-js/jsx`}
						</code>
					</pre>
				</div>
			</div>
		</section>
	);
}
