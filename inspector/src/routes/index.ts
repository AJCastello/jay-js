import { DemoDatePicker } from "@/pages/demo-date-picker";
import { ComponentName } from "@/pages/desire-state";
import { Home } from "@/pages/home";
import { TodoListExample } from "@/pages/todo-list-example";
import { Router } from "@jay-js/system";

export function Routes() {
	return Router([
		{
			path: "/",
			element: Home,
		},
		{
			path: "/date-picker",
			element: DemoDatePicker,
		},
		{
			path: "/state",
			element: ComponentName,
		},
		{
			path: "/todo",
			element: TodoListExample,
		}
	], {
		target: document.getElementById("app") || undefined
	})
}