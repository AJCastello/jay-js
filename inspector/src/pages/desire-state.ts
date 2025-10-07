import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function ComponentName() {
	const personAge = State(20);
	const classTest = State("bg-red-500");

	setInterval(() => {
		personAge.set(prev => prev + 1);
		console.log(`Idade atualizada para: ${personAge.value}`);
		if (personAge.value % 2 === 0) {
			classTest.set("bg-blue-500");
		} else {
			classTest.set("bg-red-500");
		}
	}, 500);

	return Box({
		className: classTest.value,
		children: `Idade: ${personAge.value}`,
	});
}
