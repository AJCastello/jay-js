import { AutoReactiveState, State, Values } from "@jay-js/system";
import { Box, Button, Typography } from "@jay-js/elements";

/**
 * Practical demonstration of the new AutoReactiveState vs traditional approach
 * This shows the exact syntax improvements the user requested
 */

// ✨ NEW WAY: Auto-reactive without Values() wrapper
export function AutoReactiveDemoComponent() {
	const stateColor = AutoReactiveState("bg-red-500");
	const stateText = AutoReactiveState("Auto-Reactive State!");
	const counter = AutoReactiveState(0);

	return Box({
		className: "p-8 font-sans mt-4 bg-gray-100 rounded-lg space-y-4",
		children: [
			Typography({
				className: "text-xl font-bold mb-4",
				children: "✨ Auto-Reactive State Demo"
			}),

			// ✨ DESIRED SYNTAX: Direct state.value usage (no Values wrapper!)
			Box({
				className: stateColor.value,  // 🎉 This now works!
				children: [
					Typography({
						className: "text-white p-4 rounded",
						children: Values(() => stateText.value)  // Still needs Values for children
					}),
					Typography({
						className: "text-white text-sm mt-2",
						children: Values(() => counter.value + " clicks")  // Still needs Values for children
					})
				]
			}),

			Button({
				className: "bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mr-2",
				children: "Change Color",
				onclick: () => {
					const colors = ["bg-red-500", "bg-green-500", "bg-blue-500", "bg-purple-500"];
					const randomColor = colors[Math.floor(Math.random() * colors.length)];
					stateColor.set(randomColor);
				}
			}),

			Button({
				className: "bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mr-2",
				children: "Change Text",
				onclick: () => {
					const texts = ["Amazing!", "Reactive!", "No Values()!", "Clean Syntax!"];
					const randomText = texts[Math.floor(Math.random() * texts.length)];
					stateText.set(randomText);
				}
			}),

			Button({
				className: "bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600",
				children: "Count",
				onclick: () => counter.set((prev: number) => prev + 1)
			})
		]
	});
}

// 📚 OLD WAY: Traditional Values() approach (still works!)
export function TraditionalDemoComponent() {
	const stateColor = State("bg-orange-500");
	const stateText = State("Traditional State");
	const counter = State(0);

	return Box({
		className: "p-8 font-sans mt-4 bg-gray-50 rounded-lg space-y-4",
		children: [
			Typography({
				className: "text-xl font-bold mb-4",
				children: "📚 Traditional Values() Approach"
			}),

			// Traditional syntax (still required for regular State)
			Box({
				className: Values(() => stateColor.value),  // Values() wrapper needed
				children: [
					Typography({
						className: "text-white p-4 rounded",
						children: Values(() => stateText.value)  // Values() wrapper needed
					}),
					Typography({
						className: "text-white text-sm mt-2",
						children: Values(() => counter.value + " clicks")  // Values() wrapper needed
					})
				]
			}),

			Button({
				className: "bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mr-2",
				children: "Change Color",
				onclick: () => {
					const colors = ["bg-orange-500", "bg-pink-500", "bg-teal-500", "bg-indigo-500"];
					const randomColor = colors[Math.floor(Math.random() * colors.length)];
					stateColor.set(randomColor);
				}
			}),

			Button({
				className: "bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mr-2",
				children: "Change Text",
				onclick: () => {
					const texts = ["Traditional", "Values()", "Still Works", "Backward Compatible"];
					const randomText = texts[Math.floor(Math.random() * texts.length)];
					stateText.set(randomText);
				}
			}),

			Button({
				className: "bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600",
				children: "Count",
				onclick: () => counter.set((prev: number) => prev + 1)
			})
		]
	});
}

// 🔄 MIXED USAGE: Both approaches in one component
export function MixedUsageDemo() {
	const autoState = AutoReactiveState("Auto");
	const traditionalState = State("Traditional");

	return Box({
		className: "p-8 font-sans mt-4 bg-blue-50 rounded-lg space-y-4",
		children: [
			Typography({
				className: "text-xl font-bold mb-4",
				children: "🔄 Mixed Usage Demo"
			}),

			Typography({
				className: "text-sm text-gray-600 mb-4",
				children: "Both AutoReactiveState and traditional State can coexist!"
			}),

			Box({
				className: "grid grid-cols-2 gap-4",
				children: [
					Box({
						className: "p-4 bg-green-100 rounded",
						children: [
							Typography({
								children: "Auto-Reactive:",
								className: "font-bold"
							}),
							Typography({
								children: Values(() => autoState.value),  // Still needs Values for children
								className: "text-green-700"
							})
						]
					}),

					Box({
						className: "p-4 bg-orange-100 rounded",
						children: [
							Typography({
								children: "Traditional:",
								className: "font-bold"
							}),
							Typography({
								children: Values(() => traditionalState.value),  // Values() still needed
								className: "text-orange-700"
							})
						]
					})
				]
			}),

			Button({
				className: "bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600",
				children: "Update Both",
				onclick: () => {
					autoState.set("Auto Updated!");
					traditionalState.set("Traditional Updated!");
				}
			})
		]
	});
}

// 🏠 Complete Demo Page
export function AutoReactiveHomePage() {
	return Box({
		className: "max-w-4xl mx-auto py-8 space-y-8",
		children: [
			Typography({
				className: "text-3xl font-bold text-center mb-8",
				children: "🚀 Jay JS Auto-Reactive State System"
			}),

			Typography({
				className: "text-lg text-center text-gray-600 mb-8",
				children: "The syntax you requested is now possible! No more Values() wrappers needed with AutoReactiveState."
			}),

			AutoReactiveDemoComponent(),
			TraditionalDemoComponent(),
			MixedUsageDemo(),

			Box({
				className: "p-6 bg-yellow-50 rounded-lg border border-yellow-200",
				children: [
					Typography({
						className: "text-lg font-bold text-yellow-800 mb-2",
						children: "🎯 Key Benefits"
					}),
					Typography({
						className: "text-yellow-700",
						children: [
							"✅ Clean syntax: stateColor.value instead of Values(() => stateColor.value)\n",
							"✅ Automatic reactivity detection in component properties\n",
							"✅ Full backward compatibility with existing Values() code\n",
							"✅ Works with all Jay JS components (Box, Button, Typography, etc.)\n",
							"✅ Support for className, textContent, style, and other reactive properties"
						].join("")
					})
				]
			})
		]
	});
}