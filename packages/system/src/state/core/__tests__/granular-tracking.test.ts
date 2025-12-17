import { describe, expect, it, vi } from "vitest";
import { State } from "../state.js";
import { Effect } from "../../utils/helpers.js";

describe("Automatic Granular Reactivity", () => {
	it("should only notify subscribers of changed properties (GRANULAR AUTOMÁTICO)", () => {
		const user = State({ name: "John", age: 30 });
		const nameChanges = vi.fn();
		const ageChanges = vi.fn();

		Effect(() => nameChanges(user.value.name));
		Effect(() => ageChanges(user.value.age));

		user.set((u) => ({ ...u, age: 31 }));

		expect(nameChanges).toHaveBeenCalledTimes(1);
		expect(ageChanges).toHaveBeenCalledTimes(2);
	});

	it("should track nested property access (DEEP AUTOMÁTICO)", () => {
		const user = State({
			profile: { name: "John", bio: "Developer" },
			settings: { theme: "dark" },
		});

		const bioChanges = vi.fn();
		const themeChanges = vi.fn();

		Effect(() => bioChanges(user.value.profile.bio));
		Effect(() => themeChanges(user.value.settings.theme));

		user.set((u) => ({
			...u,
			profile: { ...u.profile, bio: "Engineer" },
		}));

		expect(bioChanges).toHaveBeenCalledTimes(2);
		expect(themeChanges).toHaveBeenCalledTimes(1);
	});

	it("should maintain backward compatibility with value getter (COARSE)", () => {
		const user = State({ name: "John", age: 30 });
		const allChanges = vi.fn();

		Effect(() => allChanges(user.value));

		user.set((u) => ({ ...u, age: 31 }));

		expect(allChanges).toHaveBeenCalledTimes(2);
	});

	it("should mix coarse and granular tracking in same effect (COEXISTÊNCIA)", () => {
		const user = State({ name: "John", age: 30 });
		const settings = State({ theme: "dark" });
		const mixed = vi.fn();

		Effect(() => {
			mixed(user.value.name, settings.value);
		});

		user.set((u) => ({ ...u, age: 31 }));
		expect(mixed).toHaveBeenCalledTimes(1);

		settings.set({ theme: "light" });
		expect(mixed).toHaveBeenCalledTimes(2);
	});

	it("should handle conditional property access (DINÂMICO)", () => {
		const user = State({ isAdmin: false, permissions: [] as string[] });
		const permCheck = vi.fn();

		Effect(() => {
			if (user.value.isAdmin) {
				permCheck(user.value.permissions);
			}
		});

		user.set((u) => ({ ...u, permissions: ["read"] }));
		expect(permCheck).toHaveBeenCalledTimes(0);

		user.set((u) => ({ ...u, isAdmin: true }));
		expect(permCheck).toHaveBeenCalledTimes(1);
	});

	it("should track multiple properties in same effect", () => {
		const user = State({ name: "John", age: 30, email: "john@example.com" });
		const changes = vi.fn();

		Effect(() => {
			changes(user.value.name, user.value.age);
		});

		user.set((u) => ({ ...u, email: "j@example.com" }));
		expect(changes).toHaveBeenCalledTimes(1);

		user.set((u) => ({ ...u, name: "Jane" }));
		expect(changes).toHaveBeenCalledTimes(2);

		user.set((u) => ({ ...u, age: 31 }));
		expect(changes).toHaveBeenCalledTimes(3);
	});

	it("should handle deep nested property changes", () => {
		const data = State({
			user: {
				profile: {
					personal: {
						name: "John",
						age: 30,
					},
					settings: {
						theme: "dark",
					},
				},
			},
		});

		const nameChanges = vi.fn();
		const themeChanges = vi.fn();

		Effect(() => nameChanges(data.value.user.profile.personal.name));
		Effect(() => themeChanges(data.value.user.profile.settings.theme));

		data.set((d) => ({
			...d,
			user: {
				...d.user,
				profile: {
					...d.user.profile,
					personal: { ...d.user.profile.personal, age: 31 },
				},
			},
		}));

		expect(nameChanges).toHaveBeenCalledTimes(1);
		expect(themeChanges).toHaveBeenCalledTimes(1);

		data.set((d) => ({
			...d,
			user: {
				...d.user,
				profile: {
					...d.user.profile,
					personal: { ...d.user.profile.personal, name: "Jane" },
				},
			},
		}));

		expect(nameChanges).toHaveBeenCalledTimes(2);
		expect(themeChanges).toHaveBeenCalledTimes(1);
	});

	it("should handle array property access", () => {
		const data = State({ items: [1, 2, 3], count: 0 });
		const itemChanges = vi.fn();
		const countChanges = vi.fn();

		Effect(() => itemChanges(data.value.items));
		Effect(() => countChanges(data.value.count));

		data.set((d) => ({ ...d, count: 1 }));

		expect(itemChanges).toHaveBeenCalledTimes(1);
		expect(countChanges).toHaveBeenCalledTimes(2);

		data.set((d) => ({ ...d, items: [1, 2, 3, 4] }));

		expect(itemChanges).toHaveBeenCalledTimes(2);
		expect(countChanges).toHaveBeenCalledTimes(2);
	});

	it("should clean up granular subscriptions on unsub", () => {
		const user = State({ name: "John", age: 30 });
		const changes = vi.fn();

		let effectId: string;

		Effect(() => {
			changes(user.value.name);
		});

		expect(user._propertyEffects.has("name")).toBe(true);
		expect(user._subscriberPaths.size).toBeGreaterThan(0);

		const firstSubId = Array.from(user._subscriberPaths.keys())[0];
		user.unsub(firstSubId);

		expect(user._propertyEffects.has("name")).toBe(false);
		expect(user._subscriberPaths.size).toBe(0);
	});

	it("should clear granular tracking on state.clear()", () => {
		const user = State({ name: "John", age: 30 });

		Effect(() => user.value.name);

		expect(user._propertyEffects.size).toBeGreaterThan(0);
		expect(user._subscriberPaths.size).toBeGreaterThan(0);

		user.clear();

		expect(user._propertyEffects.size).toBe(0);
		expect(user._subscriberPaths.size).toBe(0);
		expect(user._proxiedValue).toBeUndefined();
	});

	it("should work with existing silent option", () => {
		const user = State({ name: "John", age: 30 });
		const changes = vi.fn();

		Effect(() => changes(user.value.name));

		user.set((u) => ({ ...u, name: "Jane" }), { silent: true });

		expect(changes).toHaveBeenCalledTimes(1);
	});

	it("should work with existing target option", () => {
		const user = State({ name: "John", age: 30 });
		const changes1 = vi.fn();
		const changes2 = vi.fn();

		let sub1Id: string;
		let sub2Id: string;

		Effect(() => {
			changes1(user.value.name);
		});

		Effect(() => {
			changes2(user.value.name);
		});

		const ids = Array.from(user._subscriberPaths.keys());
		sub1Id = ids[0];
		sub2Id = ids[1];

		user.set((u) => ({ ...u, name: "Jane" }), { target: sub1Id });

		expect(changes1).toHaveBeenCalledTimes(2);
		expect(changes2).toHaveBeenCalledTimes(1);
	});

	it("should handle primitive state (non-object)", () => {
		const count = State(0);
		const changes = vi.fn();

		Effect(() => changes(count.value));

		count.set(1);

		expect(changes).toHaveBeenCalledTimes(2);
	});

	it("should handle null and undefined values", () => {
		const data = State<{ value: string | null }>({ value: null });
		const changes = vi.fn();

		Effect(() => changes(data.value.value));

		data.set({ value: "test" });

		expect(changes).toHaveBeenCalledTimes(2);

		data.set({ value: null });

		expect(changes).toHaveBeenCalledTimes(3);
	});

	it("should update proxy cache when state changes", () => {
		const user = State({ name: "John" });
		const changes = vi.fn();

		Effect(() => changes(user.value.name));

		const proxy1 = user.value;

		user.set({ name: "Jane" });

		const proxy2 = user.value;

		expect(proxy1).not.toBe(proxy2);
		expect(changes).toHaveBeenCalledTimes(2);
	});
});
