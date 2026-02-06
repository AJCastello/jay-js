import { describe, expect, it, vi } from "vitest";
import { effect, childs, values, SETCHILD_MARKER, SETVALUE_MARKER } from "../../utils/helpers.js";
import { state } from "../state.js";

describe("Primitive state reactivity with manual .sub()", () => {
	it("should fire both manual sub and reactive effect when .sub() is added", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const effectCallback = vi.fn();

		// Manual subscription (like user would do)
		count.sub("manual-sub", subCallback);

		// Reactive effect (simulates what the JSX system does internally)
		effect(() => {
			effectCallback(count.value);
		});

		count.set(1);

		expect(subCallback).toHaveBeenCalledWith(1);
		expect(effectCallback).toHaveBeenCalledWith(1);
	});

	it("should fire SETCHILD-marked effect alongside manual .sub()", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const childCallback = vi.fn();

		count.sub("logger", subCallback);

		// Simulate what childs() does internally
		const setChild = Object.assign(
			() => {
				childCallback(count.value);
			},
			{ [SETCHILD_MARKER]: true, _fn: () => count.value, _ref: "node-1" },
		);
		effect(setChild);

		// Reset mocks after initial effect run
		subCallback.mockClear();
		childCallback.mockClear();

		count.set(1);

		expect(subCallback).toHaveBeenCalledWith(1);
		expect(childCallback).toHaveBeenCalledWith(1);
	});

	it("should fire SETVALUE-marked effect alongside manual .sub()", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const valueCallback = vi.fn();

		count.sub("logger", subCallback);

		// Simulate what values() does internally
		const setValue = Object.assign(
			() => {
				valueCallback(count.value);
			},
			{ [SETVALUE_MARKER]: true, _fn: () => count.value, _object_ref: {}, _path: ["text"] },
		);
		effect(setValue);

		subCallback.mockClear();
		valueCallback.mockClear();

		count.set(42);

		expect(subCallback).toHaveBeenCalledWith(42);
		expect(valueCallback).toHaveBeenCalledWith(42);
	});

	it("should fire multiple manual .sub() callbacks and reactive effects", () => {
		const count = state(0);
		const sub1 = vi.fn();
		const sub2 = vi.fn();
		const effectCb = vi.fn();

		count.sub("sub1", sub1);
		count.sub("sub2", sub2);

		effect(() => {
			effectCb(count.value);
		});

		count.set(5);

		expect(sub1).toHaveBeenCalledWith(5);
		expect(sub2).toHaveBeenCalledWith(5);
		expect(effectCb).toHaveBeenCalledWith(5);
	});

	it("should keep reactive effect working after unsub of manual subscriber", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const effectCallback = vi.fn();

		count.sub("manual", subCallback);
		effect(() => {
			effectCallback(count.value);
		});

		// Unsub the manual subscriber
		count.unsub("manual");

		effectCallback.mockClear();
		count.set(10);

		expect(subCallback).not.toHaveBeenCalledWith(10);
		expect(effectCallback).toHaveBeenCalledWith(10);
	});

	it("should fire SETCHILD effect even with .sub(run=true)", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const childCallback = vi.fn();

		// This is exactly the user's scenario: .sub() with run=true
		count.sub("title-updater", subCallback, true);

		const setChild = Object.assign(
			() => {
				childCallback(count.value);
			},
			{ [SETCHILD_MARKER]: true, _fn: () => count.value, _ref: "node-2" },
		);
		effect(setChild);

		subCallback.mockClear();
		childCallback.mockClear();

		count.set(1);
		count.set(2);
		count.set(3);

		expect(subCallback).toHaveBeenCalledTimes(3);
		expect(childCallback).toHaveBeenCalledTimes(3);
		expect(childCallback).toHaveBeenLastCalledWith(3);
	});

	it("should not fire internal effects when set() uses options.target", () => {
		const count = state(0);
		const sub1 = vi.fn();
		const childCallback = vi.fn();

		count.sub("sub1", sub1);

		const setChild = Object.assign(
			() => {
				childCallback(count.value);
			},
			{ [SETCHILD_MARKER]: true, _fn: () => count.value, _ref: "node-3" },
		);
		effect(setChild);

		sub1.mockClear();
		childCallback.mockClear();

		// Target only sub1 — internal effects should NOT run
		count.set(99, { target: "sub1" });

		expect(sub1).toHaveBeenCalledWith(99);
		expect(childCallback).not.toHaveBeenCalled();
	});

	it("should fire all effects (including internal) via trigger() with no args", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const childCallback = vi.fn();

		count.sub("manual", subCallback);

		const setChild = Object.assign(
			() => {
				childCallback(count.value);
			},
			{ [SETCHILD_MARKER]: true, _fn: () => count.value, _ref: "node-4" },
		);
		effect(setChild);

		subCallback.mockClear();
		childCallback.mockClear();

		count.trigger();

		expect(subCallback).toHaveBeenCalled();
		expect(childCallback).toHaveBeenCalled();
	});

	it("should clear internal effects on clear()", () => {
		const count = state(0);
		const subCallback = vi.fn();
		const childCallback = vi.fn();

		count.sub("manual", subCallback);

		const setChild = Object.assign(
			() => {
				childCallback(count.value);
			},
			{ [SETCHILD_MARKER]: true, _fn: () => count.value, _ref: "node-5" },
		);
		effect(setChild);

		count.clear(0);

		subCallback.mockClear();
		childCallback.mockClear();

		count.set(1);

		expect(subCallback).not.toHaveBeenCalled();
		expect(childCallback).not.toHaveBeenCalled();
	});
});

describe("Object state reactivity with manual .sub()", () => {
	it("should not regress object state with .sub() and property access", () => {
		const user = state({ name: "John", age: 30 });
		const subCallback = vi.fn();
		const effectCallback = vi.fn();

		user.sub("watcher", subCallback);

		effect(() => {
			effectCallback(user.value.name);
		});

		subCallback.mockClear();
		effectCallback.mockClear();

		user.set({ name: "Jane", age: 25 });

		expect(subCallback).toHaveBeenCalled();
		expect(effectCallback).toHaveBeenCalledWith("Jane");
	});

	it("should fire targeted effects on object property change via proxy", () => {
		const user = state({ name: "John", age: 30 });
		const subCallback = vi.fn();
		const nameEffect = vi.fn();
		const ageEffect = vi.fn();

		user.sub("watcher", subCallback);

		effect(() => {
			nameEffect(user.value.name);
		});

		effect(() => {
			ageEffect(user.value.age);
		});

		subCallback.mockClear();
		nameEffect.mockClear();
		ageEffect.mockClear();

		user.value.name = "Jane";

		expect(subCallback).toHaveBeenCalled();
		expect(nameEffect).toHaveBeenCalledWith("Jane");
		// age didn't change — should NOT re-run
		expect(ageEffect).not.toHaveBeenCalled();
	});
});

describe("Primitive state reactivity without manual .sub() (baseline)", () => {
	it("should fire SETCHILD effect without any manual .sub()", () => {
		const count = state(0);
		const childCallback = vi.fn();

		const setChild = Object.assign(
			() => {
				childCallback(count.value);
			},
			{ [SETCHILD_MARKER]: true, _fn: () => count.value, _ref: "node-baseline" },
		);
		effect(setChild);

		childCallback.mockClear();
		count.set(1);

		expect(childCallback).toHaveBeenCalledWith(1);
	});

	it("should fire plain effect() on primitive state", () => {
		const count = state(0);
		const effectCb = vi.fn();

		effect(() => {
			effectCb(count.value);
		});

		effectCb.mockClear();
		count.set(42);

		expect(effectCb).toHaveBeenCalledWith(42);
	});
});
