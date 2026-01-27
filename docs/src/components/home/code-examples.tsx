export function CodeExamples() {
	const examples = [
		{
			title: "Creating UI Components with JSX",
			language: "tsx",
			code: `// Using @jay-js/system JSX runtime
function Card({ title, content, onAction }) {
  return (
    <div className="p-6 border rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">{title}</h3>
      <p className="mb-4">{content}</p>
      <button className="btn btn-primary" onclick={onAction}>
        Learn More
      </button>
    </div>
  );
}

// Render to DOM
document.body.appendChild(
  <Card 
    title="Welcome" 
    content="Get started with Jay JS" 
    onAction={() => navigate('/docs')} 
  />
);`,
		},
		{
			title: "Reactive State Management",
			language: "typescript",
			code: `import { state, effect } from "@jay-js/system";

// Create reactive state
const counter = state({ count: 0 });

// React to changes with effect
effect(() => {
  console.log("Count changed:", counter.value.count);
});

// Update the state
function increment() {
  counter.set(prev => ({ count: prev.count + 1 }));
}

// Or use .value directly
counter.value = { count: counter.value.count + 1 };`,
		},
		{
			title: "Client-Side Routing",
			language: "typescript",
			code: `import { createRouter, navigate } from "@jay-js/system";

// Define routes
createRouter([
  {
    path: "/",
    element: HomePage,
  },
  {
    path: "/docs",
    element: DocsLayout,
    layout: true,
    children: [
      { path: "/:slug", element: ArticlePage }
    ]
  }
], { target: "#app" });

// Navigate programmatically
navigate("/docs/getting-started");`,
		},
	];

	return (
		<section className="container py-20 mx-auto bg-base-200">
			<div className="text-center mb-16">
				<p className="text-sm font-bold tracking-wider text-primary uppercase">Code Examples</p>
				<h2 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">Simple, Expressive, Powerful</h2>
				<p className="max-w-2xl mx-auto mt-4 text-lg opacity-80">
					JayJS makes it easy to write clean, maintainable code with a straightforward API.
				</p>
			</div>
			<div className="grid grid-cols-1 gap-10">
				{examples.map(({ title, language, code }) => (
					<div className="flex flex-col rounded-lg overflow-hidden border border-base-300 shadow-md">
						<div className="bg-base-100 p-4 border-b border-base-300 flex items-center justify-between">
							<h3 className="font-mono text-lg font-semibold">{title}</h3>
							<div className="badge badge-primary font-mono">{language}</div>
						</div>
						<pre className={`p-4 bg-base-300/50 overflow-x-auto language-${language}`}>
							<code className={`language-${language} font-mono text-sm`}>{code}</code>
						</pre>
					</div>
				))}
			</div>
		</section>
	);
}
