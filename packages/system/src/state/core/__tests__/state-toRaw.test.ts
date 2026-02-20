import { describe, expect, it, vi } from "vitest";
import { effect } from "../../utils/helpers.js";
import { state } from "../state.js";

describe("State toRaw", () => {
	it("should return the raw primitive value", () => {
		const myState = state(42);
		expect(myState.toRaw()).toBe(42);
	});

	it("should return the raw object without proxy", () => {
		const myState = state({ name: "John", age: 30 });
		const raw = myState.toRaw();

		expect(raw).toEqual({ name: "John", age: 30 });
		expect(raw.name).toBe("John");
	});

	it("should return the raw array without proxy", () => {
		const myState = state([1, 2, 3]);
		const raw = myState.toRaw();

		expect(raw).toEqual([1, 2, 3]);
		expect(Array.isArray(raw)).toBe(true);
	});

	it("should not trigger subscriptions when accessing properties", () => {
		const myState = state({ name: "John", age: 30 });
		const subscriber = vi.fn();

		effect(() => {
			const raw = myState.toRaw();
			raw.name;
			raw.age;
			subscriber();
		});

		expect(subscriber).toHaveBeenCalledTimes(1);

		myState.set({ name: "Jane", age: 25 });
		expect(subscriber).toHaveBeenCalledTimes(1);
	});

	it("should be safe for JSON.stringify", () => {
		const myState = state({ name: "John", items: [1, 2, 3], nested: { a: true } });
		const json = JSON.stringify(myState.toRaw());

		expect(json).toBe('{"name":"John","items":[1,2,3],"nested":{"a":true}}');
	});

	it("should reflect the latest state value after set", () => {
		const myState = state({ count: 0 });
		myState.set({ count: 5 });

		expect(myState.toRaw()).toEqual({ count: 5 });
	});

	it("should return null/undefined raw values", () => {
		const myState = state<string | null>(null);
		expect(myState.toRaw()).toBeNull();

		myState.set("hello");
		expect(myState.toRaw()).toBe("hello");
	});

	it("should not register subscriptions even inside effect", () => {
		const myState = state({ x: 1, y: 2 });
		const effectFn = vi.fn(() => {
			JSON.stringify(myState.toRaw());
		});

		effect(effectFn);
		expect(effectFn).toHaveBeenCalledTimes(1);

		myState.set({ x: 10, y: 20 });
		expect(effectFn).toHaveBeenCalledTimes(1);
	});

	it("should return the same reference as the internal data", () => {
		const original = { a: 1 };
		const myState = state(original);

		expect(myState.toRaw()).toBe(original);
	});
});
