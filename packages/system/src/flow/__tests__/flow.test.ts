/**
 * @vitest-environment jsdom
 */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { state } from "../../state/core/state.js";
import { Show } from "../show.js";
import { Each } from "../each.js";

// Helper to wait for microtasks
const tick = () => new Promise((resolve) => queueMicrotask(resolve));

// Helper to wait multiple ticks for effect propagation
const waitForEffects = async () => {
	await tick();
	await tick();
	await tick();
};

describe("Flow Control Components", () => {
	let container: HTMLDivElement;

	beforeEach(() => {
		container = document.createElement("div");
		document.body.appendChild(container);
	});

	afterEach(() => {
		container.remove();
	});

	describe("Show", () => {
		it("should render children when condition is truthy", async () => {
			const visible = state(true);

			const node = Show({
				when: () => visible.value,
				children: document.createTextNode("Hello"),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toBe("Hello");
		});

		it("should render fallback when condition is falsy", async () => {
			const visible = state(false);

			const node = Show({
				when: () => visible.value,
				fallback: document.createTextNode("Loading..."),
				children: document.createTextNode("Content"),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toBe("Loading...");
		});

		it("should switch between children and fallback reactively", async () => {
			const visible = state(false);

			const node = Show({
				when: () => visible.value,
				fallback: document.createTextNode("Hidden"),
				children: document.createTextNode("Visible"),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toBe("Hidden");

			visible.value = true;
			await waitForEffects();

			expect(container.textContent).toBe("Visible");

			visible.value = false;
			await waitForEffects();

			expect(container.textContent).toBe("Hidden");
		});

		it("should pass value to render function", async () => {
			const user = state<{ name: string } | null>({ name: "John" });

			const node = Show({
				when: () => user.value,
				children: (u) => document.createTextNode(`Hello, ${u.name}`),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toBe("Hello, John");
		});

		it("should handle static when value", async () => {
			const node = Show({
				when: true,
				children: document.createTextNode("Static true"),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toBe("Static true");
		});
	});

	describe("Each", () => {
		it("should render list items", async () => {
			const items = state([
				{ id: 1, name: "A" },
				{ id: 2, name: "B" },
				{ id: 3, name: "C" },
			]);

			const node = Each({
				data: () => items.value,
				key: "id",
				children: (item) => {
					const li = document.createElement("li");
					li.textContent = item.name;
					return li;
				},
			});

			container.appendChild(node);
			await waitForEffects();

			const lis = container.querySelectorAll("li");
			expect(lis.length).toBe(3);
			expect(lis[0].textContent).toBe("A");
			expect(lis[1].textContent).toBe("B");
			expect(lis[2].textContent).toBe("C");
		});

		it("should support function key selector", async () => {
			const items = state([
				{ category: "a", sku: 1 },
				{ category: "b", sku: 2 },
			]);

			const node = Each({
				data: () => items.value,
				key: (item) => `${item.category}-${item.sku}`,
				children: (item) => document.createTextNode(`${item.category}${item.sku}`),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toContain("a1");
			expect(container.textContent).toContain("b2");
		});

		it("should provide index to render function", async () => {
			const items = state([{ id: 1 }, { id: 2 }, { id: 3 }]);

			const node = Each({
				data: () => items.value,
				key: "id",
				children: (item, index) => document.createTextNode(`${index}:${item.id} `),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toContain("0:1");
			expect(container.textContent).toContain("1:2");
			expect(container.textContent).toContain("2:3");
		});

		it("should render fallback when data returns empty array", async () => {
			const node = Each({
				data: () => [],
				key: "id" as any,
				fallback: document.createTextNode("No items"),
				children: (item: any) => document.createTextNode(item.name),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toContain("No items");
		});

		it("should render fallback when data returns null", async () => {
			const node = Each({
				data: () => null,
				key: "id" as any,
				fallback: document.createTextNode("Empty"),
				children: (item: any) => document.createTextNode(item.name),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toContain("Empty");
		});

		it("should remove fallback when list becomes non-empty", async () => {
			const items = state<{ id: number; name: string }[]>([]);

			const node = Each({
				data: () => items.value,
				key: "id",
				fallback: document.createTextNode("No items"),
				children: (item) => {
					const span = document.createElement("span");
					span.textContent = item.name;
					return span;
				},
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toContain("No items");

			items.value = [{ id: 1, name: "Alice" }];
			await waitForEffects();

			expect(container.textContent).not.toContain("No items");
			expect(container.textContent).toContain("Alice");
		});

		it("should show fallback again when list becomes empty", async () => {
			const items = state([{ id: 1, name: "Alice" }]);

			const node = Each({
				data: () => items.value,
				key: "id",
				fallback: document.createTextNode("No items"),
				children: (item) => {
					const span = document.createElement("span");
					span.textContent = item.name;
					return span;
				},
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toContain("Alice");
			expect(container.textContent).not.toContain("No items");

			items.value = [];
			await waitForEffects();

			expect(container.textContent).toContain("No items");
			expect(container.querySelectorAll("span").length).toBe(0);
		});

		it("should work with empty list and no fallback prop", async () => {
			const node = Each({
				data: () => [],
				key: "id" as any,
				children: (item: any) => document.createTextNode(item.name),
			});

			container.appendChild(node);
			await waitForEffects();

			expect(container.textContent).toBe("");
		});
	});
});
