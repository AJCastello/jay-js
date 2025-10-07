import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function ComponentName() {
	const personAge = State(20);

	setInterval(() => {
		personAge.set(prev => prev + 1);
	}, 1000);

	return Box({
		children: `Idade: ${personAge.value}`,
	});
}

// The vite plugin should detect the state usage and add subscriptions automatically, using the Values helper.
// return Box({
// 	children: Values(() => `Idade: ${personAge.value}`)
// });

// A ideia é fazer com que o plugin realize a detecção automática do uso de estados
// e adicione as assinaturas necessárias, simplificando o código do desenvolvedor.
// Assim, o desenvolvedor pode simplesmente usar os estados diretamente na função de retorno
// sem se preocupar com a criação manual de efeitos ou estados derivados.

// Exemplo de uso direto (o plugin deve transformar isso automaticamente):
// return Box({
// 	children: `Idade: ${personAge.value}`
// });

// O plugin deve transformar o código acima em algo equivalente a:
// return Box({
// 	children: Values(() => `Idade: ${personAge.value}`)
// });

// O elemento Base deve ser capaz de lidar com estados diretamente em suas propriedades,
// como className, style, children, etc., sem a necessidade de wrappers adicionais.
// Exemplo:
// return Box({
// 	className: personAge.value > 18 ? 'adult' : 'minor',
// 	children: `Idade: ${personAge.value}`
// });

// Isso simplificaria muito o uso de estados reativos em componentes, tornando o código
// mais limpo e intuitivo.

// A ideia é que o plugin faça a transformação automática para que o desenvolvedor
// não precise se preocupar com a criação manual de efeitos ou estados derivados,
// focando apenas na lógica do componente.

// Lembrando que existe a possibilidade do estado estar sendo usado dentro de callbacks,
// como em eventos onclick, oninput, etc. O plugin deve ser capaz de detectar esses usos
// e adicionar as assinaturas necessárias para garantir a reatividade.

// Exemplo com callback:
// return Button({
// 	className: personAge.value > 18 ? 'btn-adult' : 'btn-minor',
// 	children: `Idade: ${personAge.value}`,
// 	onclick: () => alert(`Idade atual: ${personAge.value}`)
// });

// O plugin deve transformar isso em algo que garanta que o componente seja atualizado
// corretamente quando o estado mudar, sem que o desenvolvedor precise fazer nada extra.

// Isso pode envolver a criação de efeitos automáticos que monitoram os estados usados
// dentro dos callbacks, garantindo que qualquer mudança nos estados reflita corretamente
// na interface do usuário.

// Em resumo, o objetivo é simplificar ao máximo o uso de estados reativos em componentes,
// permitindo que o desenvolvedor escreva código limpo e direto, enquanto o plugin cuida
// da reatividade por trás dos panos.

// O plugin deve ser capaz de lidar com estados usados em qualquer propriedade
// dos componentes, incluindo propriedades aninhadas e dentro de arrays ou objetos.
// Exemplo com array:
// return Box({
// 	children: [
// 		Typography({ children: `Idade: ${personAge.value}` }),
// 		Button({
// 			className: personAge.value > 18 ? 'btn-adult' : 'btn-minor',
// 			children: `Clique aqui`,
// 			onclick: () => alert(`Idade atual: ${personAge.value}`)
// 		})
// 	]
// });

// O plugin deve transformar isso em algo que garanta que qualquer mudança no estado
// seja refletida corretamente em todas as partes do componente onde o estado é usado,
// sem que o desenvolvedor precise fazer nada extra.

// Isso pode envolver a criação de efeitos automáticos que monitoram os estados usados
// em qualquer nível de profundidade dentro das propriedades dos componentes.

// Em resumo, o objetivo é permitir que o desenvolvedor use estados reativos de forma
// intuitiva e direta, enquanto o plugin cuida da reatividade em todas as situações possíveis.

// O plugin deve realizar a transformação automática do código para garantir a reatividade
// realizando a transformação em tempo de compilação, antes do código ser executado.
// Isso significa que o plugin deve analisar o código fonte, identificar os usos de estados
// e inserir as chamadas necessárias para criar efeitos ou estados derivados antes do
// código ser executado no navegador.

// Deve ser algo semelhante ao que frameworks como Svelte fazem, onde a reatividade
// é gerenciada em tempo de compilação, permitindo que o desenvolvedor escreva código
// limpo e direto, sem a necessidade de wrappers ou chamadas manuais para gerenciar a
// reatividade.

// Em resumo, o plugin deve transformar o código fonte para garantir que qualquer uso
// de estados reativos seja automaticamente monitorado e atualizado, proporcionando
// uma experiência de desenvolvimento mais fluida e intuitiva.

// Sobre o desempenho, o plugin deve ser eficiente na transformação do código,
// evitando adicionar sobrecarga desnecessária. Deve ser capaz de identificar apenas
// os usos relevantes de estados e criar os efeitos ou estados derivados necessários
// sem duplicar assinaturas ou criar efeitos redundantes.

// O plugin deve ser capaz de lidar com casos complexos, como estados usados dentro
// de loops, condicionais e callbacks, garantindo que a reatividade funcione corretamente
// em todas essas situações.

// As subscrições devem ser gerenciadas de forma eficiente, evitando vazamentos de memória
// e garantindo que os efeitos sejam limpos quando não forem mais necessários.
// O componente Base já possui gerenciamento de ciclo de vida chamado de onmount e onunmount
// que podem ser utilizados para esse propósito.
// O plugin deve aproveitar esses hooks para garantir que as subscrições removidas quando o componente for desmontado.

// Tanto Values, Effect e Derived utilizam o subscriberManager para gerenciar as subscrições.
// O plugin deve garantir que as subscrições sejam criadas e removidas corretamente
// utilizando esse mecanismo, evitando vazamentos de memória e garantindo a eficiência
// do sistema reativo.