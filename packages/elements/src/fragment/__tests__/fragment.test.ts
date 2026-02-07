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

		expect(fragment.childNodes.length).toBe(2);
		expect(fragment.childNodes[0].textContent).toBe("Valid");
		expect(fragment.childNodes[1].textContent).toBe("Element");
	});

	it("should simulate JSX component returning null in Fragment", () => {
		const CompA = () => null;
		const CompB = () => {
			const div = document.createElement("div");
			div.textContent = "Hello";
			return div;
		};

		const fragment = Fragment({
			children: [CompA(), CompB()],
		});

		expect(fragment.childNodes.length).toBe(1);
		expect(fragment.textContent).toBe("Hello");
		expect(fragment.textContent).not.toContain("null");
	});
});
