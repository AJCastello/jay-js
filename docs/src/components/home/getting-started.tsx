import { IconArrowRightDuotone } from "../icons";

export function GettingStarted() {
	const steps = [
		{
			number: "01",
			title: "Installation",
			description: "Get started by installing the core package using your preferred package manager.",
			code: "npm install @jay-js/system",
		},
		{
			number: "02",
			title: "Create Your First Component",
			description: "Build a simple component using JSX syntax with @jay-js/system.",
			code: `// HelloWorld.tsx
function HelloWorld() {
  return (
    <div className="p-4 border rounded">
      <p>Hello, World!</p>
      <button 
        className="btn btn-primary mt-2"
        onclick={() => alert("Welcome to Jay JS!")}
      >
        Click me
      </button>
    </div>
  );
}

document.body.appendChild(<HelloWorld />);`,
		},
		{
			number: "03",
			title: "Add State Management",
			description: "Implement reactive state with @jay-js/system's lightweight state management.",
			code: `import { state, effect } from "@jay-js/system";

// Create reactive state
const counter = state({ count: 0 });

// React to state changes
effect(() => {
  document.getElementById("count").textContent = 
    String(counter.value.count);
});

// Update state
document.getElementById("increment").onclick = () => {
  counter.set(prev => ({ count: prev.count + 1 }));
};`,
		},
	];

	return (
		<section className="container py-20 mx-auto">
			<div className="text-center mb-16">
				<p className="text-sm font-bold tracking-wider text-primary uppercase">Getting Started</p>
				<h2 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">Up and Running in Minutes</h2>
				<p className="max-w-2xl mx-auto mt-4 text-lg opacity-80">
					Follow these simple steps to build your first JayJS application.
				</p>
			</div>
			<div className="grid grid-cols-1 gap-12">
				{steps.map(({ number, title, description, code }) => (
					<div className="flex flex-col md:flex-row gap-8 items-start">
						<div className="shrink-0 flex items-center justify-center bg-primary text-primary-content w-16 h-16 rounded-full font-bold text-xl">
							{number}
						</div>
						<div className="grow">
							<h3 className="text-2xl font-bold mb-2">{title}</h3>
							<p className="mb-4 opacity-80">{description}</p>
							<div className="bg-base-200 rounded-lg border border-base-300 overflow-hidden">
								<pre className="p-4 overflow-x-auto language-typescript">
									<code className="language-typescript font-mono text-sm">{code}</code>
								</pre>
							</div>
						</div>
					</div>
				))}
			</div>
			<div className="mt-12 text-center">
				<a href="/docs/getting-started" className="btn btn-primary btn-lg gap-2">
					Explore Full Documentation
					<IconArrowRightDuotone className="w-5 h-5" />
				</a>
			</div>
		</section>
	);
}
