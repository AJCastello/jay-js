import { AutoReactiveState, Values } from "@jay-js/system";
import { Box, Button, Typography } from "@jay-js/elements";

export function TestAutoReactive() {
	// Usando o novo AutoReactiveState
	const stateColor = AutoReactiveState("bg-red-500");

	return Box({
		className: "p-8 font-sans mt-4 bg-gray-100 rounded-lg",
		children: [
			Typography({
				className: "text-2xl font-bold mb-4",
				children: "🧪 Test Auto-Reactive State"
			}),

			// ✨ Teste APENAS className (que deveria funcionar)
			Box({
				className: stateColor.value,  // Deveria ser auto-reativo agora!
				children: Typography({
					className: "text-white p-4 rounded text-center",
					children: "Conteúdo estático - só testando className"
				})
			}),

			Button({
				className: "mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600",
				children: "Mudar Cor para Verde",
				onclick: () => {
					stateColor.set("bg-green-500");
				}
			}),

			Button({
				className: "mt-2 ml-2 bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600",
				children: "Mudar Cor para Azul",
				onclick: () => {
					stateColor.set("bg-blue-500");
				}
			}),

			Typography({
				className: "mt-4 text-sm text-gray-600",
				children: "Se o box acima muda de cor quando você clica nos botões, o AutoReactiveState está funcionando!"
			})
		]
	});
}