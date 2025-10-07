import { Box, Button, Input } from "@jay-js/elements";
import { State, Derived, StateType } from "@jay-js/system";

interface Task {
	id: number;
	text: string;
	completed: boolean;
}

// Componente individual para cada tarefa - evita re-render desnecessário
function TaskItem(taskId: number, tasks: StateType<Task[]>, onToggle: (id: number) => void, onRemove: (id: number) => void) {
	// Derived state que observa apenas esta tarefa específica
	const currentTask = Derived(() =>
		tasks.value.find((t: Task) => t.id === taskId)
	);

	// Se a tarefa não existe mais, retorna null
	if (!currentTask.value) return null;

	const task = currentTask.value;

	return Box({
		className: `flex items-center gap-2.5 p-2.5 border border-gray-300 rounded transition-all duration-200 ${task.completed ? 'bg-gray-50' : 'bg-white'}`,
		children: [
			// Checkbox para marcar como concluída
			Input({
				type: "checkbox",
				checked: task.completed,
				onchange: () => onToggle(task.id),
				className: "cursor-pointer"
			}),

			// Texto da tarefa
			Box({
				tag: "span",
				className: `flex-1 text-base ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`,
				children: [task.text]
			}),

			// Botão de remover
			Button({
				onclick: () => onRemove(task.id),
				className: "px-2.5 py-1.5 bg-red-600 text-white border-0 rounded cursor-pointer text-sm hover:bg-red-700 transition-colors",
				children: ["Remover"]
			})
		]
	});
}

export function TodoListExample() {
	const newTask = State("");
	const tasks = State<Task[]>([]);

	// Cache de componentes de tarefas para evitar re-criação
	const taskComponents = new Map<number, any>();

	const addTask = () => {
		if (newTask.value.trim()) {
			const newTaskObj: Task = {
				id: Date.now(),
				text: newTask.value.trim(),
				completed: false
			};
			tasks.value = [...tasks.value, newTaskObj];
			newTask.value = "";
		}
	};

	const toggleTask = (id: number) => {
		tasks.value = tasks.value.map(task =>
			task.id === id ? { ...task, completed: !task.completed } : task
		);
	};

	const removeTask = (id: number) => {
		// Remove do cache ao deletar
		taskComponents.delete(id);
		tasks.value = tasks.value.filter(task => task.id !== id);
	};

	const handleKeyPress = (event: KeyboardEvent) => {
		if (event.key === "Enter") {
			addTask();
		}
	};

	// Função para renderizar lista otimizada
	const renderTaskList = () => {
		return tasks.value.map(task => {
			// Reutiliza componente existente ou cria novo
			if (!taskComponents.has(task.id)) {
				taskComponents.set(task.id, TaskItem(task.id, tasks, toggleTask, removeTask));
			}

			// Retorna o componente cacheado
			return taskComponents.get(task.id);
		});
	};

	// Derived state para estatísticas - só recalcula quando necessário
	const totalTasks = Derived(() => tasks.value.length);
	const completedTasks = Derived(() => tasks.value.filter(t => t.completed).length);
	const pendingTasks = Derived(() => totalTasks.value - completedTasks.value);

	return Box({
		className: "p-5 max-w-lg mx-auto font-sans",
		children: [
			// Título
			Box({
				tag: "h1",
				className: "text-center text-gray-800 mb-5 text-2xl font-bold",
				children: ["Todo List"]
			}),

			// Input para nova tarefa
			Box({
				className: "flex gap-2.5 mb-5",
				children: [
					Input({
						type: "text",
						placeholder: "Digite uma nova tarefa...",
						value: newTask.value,
						oninput: (e: Event) => {
							newTask.value = (e.target as HTMLInputElement).value;
						},
						onkeypress: handleKeyPress,
						className: "flex-1 p-2.5 border border-gray-300 rounded text-base"
					}),
					Button({
						onclick: addTask,
						className: "px-5 py-2.5 bg-blue-600 text-white border-0 rounded cursor-pointer text-base hover:bg-blue-700 transition-colors",
						children: ["Adicionar"]
					})
				]
			}),

			// Lista de tarefas
			Box({
				className: "flex flex-col gap-2.5",
				children: renderTaskList()
			}),

			// Contador de tarefas
			Box({
				className: "mt-5 text-center text-gray-500 text-sm",
				children: [
					`Total: ${totalTasks.value} tarefas | `,
					`Concluídas: ${completedTasks.value} | `,
					`Pendentes: ${pendingTasks.value}`
				]
			})
		]
	});
}
