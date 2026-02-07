/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from "vitest";
import { Fragment } from "../fragment.js";

/**
 * Real-world JSX Fragment tests demonstrating the null rendering fix
 * This simulates the exact user scenario with components returning null
 */
describe("Fragment - JSX Real World Examples", () => {
	it("should handle JSX-like syntax with components returning null", () => {
		// Simulate component functions
		const CompA = ({ show }: { show: boolean }) => {
			if (!show) return null;
			const div = document.createElement("div");
			div.textContent = "Component A";
			return div;
		};

		const CompB = () => {
			const div = document.createElement("div");
			div.textContent = "Component B";
			return div;
		};

		// Simulate JSX: <><CompA show={false} /><CompB /></>
		const fragment = Fragment({
			children: [CompA({ show: false }), CompB()],
		});

		// CompA returns null, CompB returns a div
		// The bug would have rendered "null" text, but now it should be filtered
		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.textContent).toBe("Component B");
		expect(fragment.textContent).not.toContain("null");

		// Append to DOM to verify rendering
		const container = document.createElement("div");
		container.appendChild(fragment);

		expect(container.innerHTML).toBe("<div>Component B</div>");
		expect(container.innerHTML).not.toContain("null");
	});

	it("should handle conditional rendering with all nulls", () => {
		const CompA = ({ show }: { show: boolean }) => (show ? document.createElement("div") : null);
		const CompB = ({ show }: { show: boolean }) => (show ? document.createElement("span") : null);
		const CompC = ({ show }: { show: boolean }) => (show ? document.createElement("p") : null);

		// All components return null
		const fragment = Fragment({
			children: [CompA({ show: false }), CompB({ show: false }), CompC({ show: false })],
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");

		const container = document.createElement("div");
		container.appendChild(fragment);
		expect(container.innerHTML).toBe("");
	});

	it("should handle mixed conditional components", () => {
		interface User {
			name: string;
			isAdmin: boolean;
		}

		const user: User | null = { name: "John", isAdmin: false };

		const UserHeader = () => {
			if (!user) return null;
			const header = document.createElement("h1");
			header.textContent = user.name;
			return header;
		};

		const AdminBadge = () => {
			if (!user || !user.isAdmin) return null;
			const badge = document.createElement("span");
			badge.textContent = "Admin";
			return badge;
		};

		const UserActions = () => {
			const div = document.createElement("div");
			div.textContent = "Actions";
			return div;
		};

		// Simulate: <><UserHeader /><AdminBadge /><UserActions /></>
		const fragment = Fragment({
			children: [UserHeader(), AdminBadge(), UserActions()],
		});

		// Should have header and actions, but no admin badge
		expect(fragment.childNodes.length).toBe(2);

		const container = document.createElement("div");
		container.appendChild(fragment);

		expect(container.querySelector("h1")?.textContent).toBe("John");
		expect(container.querySelector("span")).toBeNull(); // No admin badge
		expect(container.querySelector("div")?.textContent).toBe("Actions");

		// Verify no "null" text appears
		expect(container.textContent).not.toContain("null");
	});

	it("should handle user's exact scenario: drawer with conditional content", () => {
		interface Task {
			id: number;
			title: string;
		}

		let selectedTask: Task | null = null;

		const DrawerHeader = () => {
			if (!selectedTask) return null;
			const header = document.createElement("div");
			header.className = "drawer-header";
			header.textContent = selectedTask.title;
			return header;
		};

		const DrawerForm = () => {
			if (!selectedTask) return null;
			const form = document.createElement("div");
			form.className = "drawer-form";
			form.textContent = "Edit form";
			return form;
		};

		// Initial state: no task selected
		// Simulate: <><DrawerHeader /><DrawerForm /></>
		let fragment = Fragment({
			children: [DrawerHeader(), DrawerForm()],
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");

		// Select a task
		selectedTask = { id: 1, title: "My Task" };

		fragment = Fragment({
			children: [DrawerHeader(), DrawerForm()],
		});

		expect(fragment.childNodes.length).toBe(2);

		const container = document.createElement("div");
		container.appendChild(fragment);

		expect(container.querySelector(".drawer-header")?.textContent).toBe("My Task");
		expect(container.querySelector(".drawer-form")?.textContent).toBe("Edit form");

		// Most importantly: no "null" text should appear anywhere
		expect(container.textContent).not.toContain("null");
		expect(container.innerHTML).not.toContain("null");
	});

	it("should handle boolean conditional rendering", () => {
		const showHeader = false;
		const showContent = true;
		const showFooter = undefined;

		// Helper to create div from string
		function createDiv(text: string) {
			const el = document.createElement("div");
			el.textContent = text;
			return el;
		}

		const fragment = Fragment({
			children: [
				showHeader ? createDiv("Header") : null,
				showContent ? createDiv("Content") : null,
				showFooter ? createDiv("Footer") : null,
			],
		});

		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.textContent).toBe("Content");

		const container = document.createElement("div");
		container.appendChild(fragment);

		expect(container.innerHTML).toBe("<div>Content</div>");
	});
});
