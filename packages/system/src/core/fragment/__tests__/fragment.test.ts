/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from "vitest";
import { Fragment } from "../fragment.js";

describe("Fragment - Null/Undefined/Boolean Handling", () => {
	it("should not render null as text 'null'", () => {
		const fragment = Fragment({
			children: [null],
		});

		// Fragment should be empty when only null is passed
		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should not render undefined as text 'undefined'", () => {
		const fragment = Fragment({
			children: [undefined],
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should not render boolean true as text 'true'", () => {
		const fragment = Fragment({
			children: [true],
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should not render boolean false as text 'false'", () => {
		const fragment = Fragment({
			children: [false],
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should filter out null values from mixed array", () => {
		const div1 = document.createElement("div");
		div1.textContent = "First";

		const div2 = document.createElement("div");
		div2.textContent = "Second";

		const fragment = Fragment({
			children: [div1, null, div2],
		});

		// Should only have 2 children (div1 and div2), null should be filtered
		expect(fragment.childNodes.length).toBe(2);
		expect(fragment.childNodes[0].textContent).toBe("First");
		expect(fragment.childNodes[1].textContent).toBe("Second");
	});

	it("should filter out all non-renderable values from mixed array", () => {
		const div = document.createElement("div");
		div.textContent = "Valid";

		const span = document.createElement("span");
		span.textContent = "Element";

		const fragment = Fragment({
			children: [null, div, undefined, false, span, true, null],
		});

		// Should only have 2 children (div and span)
		expect(fragment.childNodes.length).toBe(2);
		expect(fragment.childNodes[0].textContent).toBe("Valid");
		expect(fragment.childNodes[1].textContent).toBe("Element");
	});

	it("should handle single null child (non-array)", () => {
		const fragment = Fragment({
			children: null as any,
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should handle single undefined child (non-array)", () => {
		const fragment = Fragment({
			children: undefined as any,
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should handle single true child (non-array)", () => {
		const fragment = Fragment({
			children: true as any,
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should handle single false child (non-array)", () => {
		const fragment = Fragment({
			children: false as any,
		});

		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should render valid string children", () => {
		const fragment = Fragment({
			children: ["Hello", "World"],
		});

		expect(fragment.childNodes.length).toBe(2);
		expect(fragment.textContent).toBe("HelloWorld");
	});

	it("should render valid DOM nodes", () => {
		const div = document.createElement("div");
		div.textContent = "Content";

		const fragment = Fragment({
			children: [div],
		});

		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.firstChild).toBe(div);
	});

	it("should handle single valid element (non-array)", () => {
		const div = document.createElement("div");
		div.textContent = "Single Element";

		const fragment = Fragment({
			children: div,
		});

		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.firstChild?.textContent).toBe("Single Element");
	});

	it("should handle single valid string (non-array)", () => {
		const fragment = Fragment({
			children: "Text Content",
		});

		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.textContent).toBe("Text Content");
	});

	it("should simulate JSX component returning null in Fragment", () => {
		// Simulates: const CompA = () => null; const CompB = () => <div>Hello</div>;
		// const result = <><CompA /><CompB /></>

		const CompA = () => null;
		const CompB = () => {
			const div = document.createElement("div");
			div.textContent = "Hello";
			return div;
		};

		const fragment = Fragment({
			children: [CompA(), CompB()],
		});

		// Should only contain CompB's div, CompA's null should be filtered
		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.textContent).toBe("Hello");
		// Verify no "null" text appears
		expect(fragment.textContent).not.toContain("null");
	});

	it("should handle all components returning null", () => {
		const CompA = () => null;
		const CompB = () => null;
		const CompC = () => null;

		const fragment = Fragment({
			children: [CompA(), CompB(), CompC()],
		});

		// Should be completely empty
		expect(fragment.childNodes.length).toBe(0);
		expect(fragment.textContent).toBe("");
	});

	it("should handle conditional component returns", () => {
		const showHeader = false;
		const showContent = true;
		const showFooter = false;

		const Header = () => (showHeader ? document.createElement("header") : null);
		const Content = () => {
			if (!showContent) return null;
			const div = document.createElement("div");
			div.textContent = "Content";
			return div;
		};
		const Footer = () => (showFooter ? document.createElement("footer") : null);

		const fragment = Fragment({
			children: [Header(), Content(), Footer()],
		});

		// Should only contain Content
		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.textContent).toBe("Content");
	});
});
