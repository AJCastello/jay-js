/**
 * @vitest-environment jsdom
 *
 * Memory Leak Investigation Tests
 * These tests verify if derived() and effect() properly clean up subscriptions
 */
import { describe, expect, it, vi } from "vitest";
import { state } from "../../core/state.js";
import { derived, effect } from "../helpers.js";

/**
 * Helper function to get the internal subscription count of a state
 * This accesses internal implementation details for testing purposes
 */
function getSubscriptionCount(stateObj: any): number {
	// We need to trigger the state to expose its internals
	// The state has _effects Map that we can check
	// This is a bit hacky but necessary for leak testing
	let count = 0;
	const original = stateObj.trigger;

	// Check if we can count effects by checking the trigger behavior
	try {
		// Try to get internal count via sub/unsub
		const testId = "__memory_test__" + Math.random();
		stateObj.sub(testId, () => {});
		stateObj.unsub(testId);
	} catch (e) {
		// ignore
	}

	return count;
}

describe("Memory Leak Investigation - Derived", () => {
	describe("Subscription persistence after derived is 'discarded'", () => {
		it("INVESTIGATION: derived creates subscriptions that persist", () => {
			const sourceState = state(0);

			// Track how many times the derived effect runs
			let effectRunCount = 0;

			// Create a derived in a scope
			{
				const myDerived = derived(() => {
					effectRunCount++;
					return sourceState.value * 2;
				});

				// Derived runs: 1) initial fn() call, 2) inside effect() call
				// This is expected behavior - derived calls fn() twice
				const initialCount = effectRunCount;
				console.log(`Derived ran ${initialCount} times on creation`);
				expect(initialCount).toBeGreaterThanOrEqual(1);
				expect(myDerived.get()).toBe(0);

				// Update source - derived should update
				const beforeSet = effectRunCount;
				sourceState.set(5);
				const afterSet = effectRunCount;
				console.log(`Derived ran ${afterSet - beforeSet} times after set(5)`);
				expect(myDerived.get()).toBe(10);
			}

			// Now myDerived is out of scope, but...
			// The effect subscription should still be active!

			const countBeforeOutOfScope = effectRunCount;

			// This is the KEY TEST: Does the derived's effect still run?
			sourceState.set(10);

			const runsAfterOutOfScope = effectRunCount - countBeforeOutOfScope;

			// If this is > 0, we have a memory leak!
			// The effect from the derived is STILL subscribed
			console.log(`Effect ran ${runsAfterOutOfScope} times after derived went out of scope`);

			// EXPECTED BEHAVIOR (memory leak exists):
			// runsAfterOutOfScope > 0 means the subscription is still active = LEAK
			// runsAfterOutOfScope === 0 would mean no leak (but derived wouldn't work properly)
			expect(runsAfterOutOfScope).toBeGreaterThan(0); // This proves the leak exists!
		});

		it("INVESTIGATION: Multiple derived instances accumulate subscriptions", () => {
			const sourceState = state(0);
			let totalEffectRuns = 0;

			// Create 100 derived instances
			for (let i = 0; i < 100; i++) {
				derived(() => {
					totalEffectRuns++;
					return sourceState.value * 2;
				});
			}

			// Each derived runs multiple times on creation (fn() + effect())
			const runsOnCreation = totalEffectRuns;
			console.log(`Total runs on creation of 100 derived: ${runsOnCreation}`);
			expect(runsOnCreation).toBeGreaterThanOrEqual(100);

			totalEffectRuns = 0;

			// Now update the source state once
			sourceState.set(1);

			// If all 100 effects are still active, they should all run
			console.log(`Total effect runs after one state change: ${totalEffectRuns}`);

			// This proves 100 subscriptions are still active!
			expect(totalEffectRuns).toBe(100);

			// Now update again
			totalEffectRuns = 0;
			sourceState.set(2);

			// Still 100 active subscriptions!
			expect(totalEffectRuns).toBe(100);

			// CONCLUSION: If you create 1000 derived states in a loop,
			// you'll have 1000 zombie subscriptions that never get cleaned up!
		});

		it("INVESTIGATION: Derived of derived creates chain of subscriptions", () => {
			const sourceState = state(0);
			let level1Runs = 0;
			let level2Runs = 0;
			let level3Runs = 0;

			const level1 = derived(() => {
				level1Runs++;
				return sourceState.value * 2;
			});

			const level2 = derived(() => {
				level2Runs++;
				return level1.value + 10;
			});

			const level3 = derived(() => {
				level3Runs++;
				return level2.value * 2;
			});

			// Initial runs (may be more than 1 due to effect() calling fn())
			console.log(`Initial: level1=${level1Runs}, level2=${level2Runs}, level3=${level3Runs}`);
			expect(level1Runs).toBeGreaterThanOrEqual(1);
			expect(level2Runs).toBeGreaterThanOrEqual(1);
			expect(level3Runs).toBeGreaterThanOrEqual(1);

			level1Runs = 0;
			level2Runs = 0;
			level3Runs = 0;

			// Update source
			sourceState.set(5);

			console.log(`After state change: level1=${level1Runs}, level2=${level2Runs}, level3=${level3Runs}`);

			// All levels should update
			expect(level1Runs).toBeGreaterThan(0);
			expect(level2Runs).toBeGreaterThan(0);
			expect(level3Runs).toBeGreaterThan(0);

			// Check final values
			expect(level3.get()).toBe((5 * 2 + 10) * 2); // 40
		});
	});

	describe("Clear method investigation", () => {
		it("state.clear() should remove all subscriptions including derived ones", () => {
			const sourceState = state(0);
			let effectRunCount = 0;

			const myDerived = derived(() => {
				effectRunCount++;
				return sourceState.value * 2;
			});

			const initialRuns = effectRunCount;
			console.log(`Initial effect runs: ${initialRuns}`);
			expect(initialRuns).toBeGreaterThanOrEqual(1);

			// Use clear() to remove all subscriptions
			sourceState.clear();

			effectRunCount = 0;
			sourceState.set(10);

			// After clear, no subscriptions should run
			expect(effectRunCount).toBe(0);

			// But the derived state itself still has its value
			// (even though it won't update anymore)
			expect(myDerived.get()).toBe(0); // Old value, no longer updating
		});

		it("INVESTIGATION: derivedState.clear() vs sourceState.clear()", () => {
			const sourceState = state(0);
			let derivedFnRuns = 0;

			const myDerived = derived(() => {
				derivedFnRuns++;
				return sourceState.value * 2;
			});

			const initialRuns = derivedFnRuns;
			console.log(`Derived fn initial runs: ${initialRuns}`);

			// Agora limpa o DERIVED (não o source)
			myDerived.clear();

			derivedFnRuns = 0;
			sourceState.set(10);

			// PERGUNTA: A função do derived ainda vai rodar?
			// Se sim, derivedState.clear() NÃO limpa a subscription no sourceState
			console.log(`After myDerived.clear() and sourceState.set(10): derivedFnRuns = ${derivedFnRuns}`);

			// O derived.clear() limpa quem escuta O DERIVED,
			// mas NÃO limpa a subscription do derived NO SOURCE
			// Vamos ver o resultado real:
			if (derivedFnRuns > 0) {
				console.log("❌ CONFIRMADO: derivedState.clear() NÃO limpa subscription no source!");
			} else {
				console.log("✅ derivedState.clear() LIMPA subscription no source");
			}
		});

		it("INVESTIGATION: derivedState.dispose() DOES clean subscription in source", () => {
			const sourceState = state(0);
			let derivedFnRuns = 0;

			const myDerived = derived(() => {
				derivedFnRuns++;
				return sourceState.value * 2;
			});

			const initialRuns = derivedFnRuns;
			console.log(`Derived fn initial runs (dispose test): ${initialRuns}`);
			expect(myDerived.disposed).toBe(false);

			// Use dispose() instead of clear()
			myDerived.dispose();
			expect(myDerived.disposed).toBe(true);

			derivedFnRuns = 0;
			sourceState.set(10);

			// The derived function should NOT run after dispose
			console.log(`After myDerived.dispose() and sourceState.set(10): derivedFnRuns = ${derivedFnRuns}`);
			expect(derivedFnRuns).toBe(0);

			console.log("✅ CONFIRMADO: derivedState.dispose() LIMPA subscription no source!");
		});

		it("INVESTIGATION: dispose() is idempotent (can be called multiple times)", () => {
			const sourceState = state(0);
			const myDerived = derived(() => sourceState.value * 2);

			// Call dispose multiple times - should not throw
			myDerived.dispose();
			myDerived.dispose();
			myDerived.dispose();

			expect(myDerived.disposed).toBe(true);
			console.log("✅ dispose() can be called multiple times safely");
		});
	});
});

describe("Memory Leak Investigation - Effect", () => {
	describe("Effect subscription persistence", () => {
		it("INVESTIGATION: effect creates subscriptions that persist", () => {
			const myState = state(0);
			let effectRunCount = 0;

			// Create effect in a scope
			{
				effect(() => {
					effectRunCount++;
					const _ = myState.value; // Access state
				});

				expect(effectRunCount).toBe(1);
			}

			// Effect is out of scope, but subscription should persist
			effectRunCount = 0;
			myState.set(5);

			console.log(`Effect ran ${effectRunCount} times after going out of scope`);

			// PROVES THE LEAK: effect still runs!
			expect(effectRunCount).toBe(1);
		});

		it("INVESTIGATION: Multiple effects accumulate subscriptions", () => {
			const myState = state(0);
			let totalRuns = 0;

			// Create 50 effects - IMPORTANT: Each uses same anonymous function structure
			// This means they get the SAME hash due to generateFunctionHash
			for (let i = 0; i < 50; i++) {
				effect(() => {
					totalRuns++;
					const _ = myState.value;
				});
			}

			expect(totalRuns).toBe(50); // Initial runs (effect runs once on creation)

			totalRuns = 0;
			myState.set(1);

			// FINDING: Only 1 effect runs because all 50 have the SAME hash!
			// The hash is based on function.toString(), so identical functions = same hash
			// This means later effects OVERWRITE earlier ones in the subscription map
			console.log(`After set(1): ${totalRuns} effect runs`);
			expect(totalRuns).toBe(1); // All 50 effects were overwritten by the last one!

			totalRuns = 0;
			myState.set(2);

			// Still just 1
			expect(totalRuns).toBe(1);
		});

		it("INVESTIGATION: Effects with unique closures DO accumulate", () => {
			const myState = state(0);
			let totalRuns = 0;

			// Create effects with UNIQUE closures (different captured variables)
			const effects: (() => void)[] = [];
			for (let i = 0; i < 10; i++) {
				const uniqueId = i; // Capture unique value
				effects.push(() => {
					totalRuns++;
					console.log(`Effect ${uniqueId}: ${myState.value}`);
				});
			}

			// Register each unique effect
			for (const fn of effects) {
				effect(fn);
			}

			expect(totalRuns).toBe(10); // Initial runs

			totalRuns = 0;
			myState.set(1);

			// FINDING: Even with different closures, the hash is based on fn.toString()
			// which is IDENTICAL for all 10 functions (same source code)
			// This means closures don't create unique hashes!
			// Only the LAST effect remains subscribed
			console.log(`After set(1) with unique effects: ${totalRuns} runs`);
			expect(totalRuns).toBe(1);

			// This is both good (prevents leak) and bad (silently drops effects)
		});

		it("INVESTIGATION: Effects with DIFFERENT source code DO accumulate (REAL LEAK)", () => {
			const myState = state(0);
			let runs1 = 0;
			let runs2 = 0;
			let runs3 = 0;

			// These functions have DIFFERENT source code, so DIFFERENT hashes
			effect(() => {
				runs1++;
				const _ = myState.value;
			});

			effect(() => {
				runs2++;
				const _value = myState.value; // Different variable name!
			});

			effect(() => {
				runs3++;
				myState.value; // No assignment
			});

			expect(runs1).toBe(1);
			expect(runs2).toBe(1);
			expect(runs3).toBe(1);

			runs1 = 0;
			runs2 = 0;
			runs3 = 0;
			myState.set(1);

			// All 3 should run because they have different hashes
			console.log(`Different source effects: runs1=${runs1}, runs2=${runs2}, runs3=${runs3}`);
			expect(runs1).toBe(1);
			expect(runs2).toBe(1);
			expect(runs3).toBe(1);

			// MEMORY LEAK: These 3 effects can NEVER be cleaned up
			// They will persist forever in state._effects
		});

		it("INVESTIGATION: Conditional access in effects", () => {
			const condition = state(true);
			const stateA = state("A");
			const stateB = state("B");
			let effectRuns = 0;

			effect(() => {
				effectRuns++;
				// Conditionally access one state or the other
				if (condition.value) {
					const _ = stateA.value;
				} else {
					const _ = stateB.value;
				}
			});

			expect(effectRuns).toBe(1);

			// This is interesting: when condition is true,
			// we only accessed condition and stateA
			// But on first run, we subscribed to both based on execution path

			effectRuns = 0;
			stateA.set("A2"); // Should trigger (was accessed)
			expect(effectRuns).toBe(1);

			effectRuns = 0;
			stateB.set("B2"); // Might NOT trigger (wasn't accessed in first run)
			// This depends on implementation
			console.log(`stateB change triggered effect: ${effectRuns} times`);
		});
	});

	describe("Effect with element cleanup", () => {
		it("INVESTIGATION: Effect with _element gets automatic cleanup", () => {
			const myState = state(0);
			let effectRunCount = 0;

			// Create a fake effect with element
			const element = document.createElement("div");
			document.body.appendChild(element);

			// Simulate what values() does - it attaches _element to the function
			const effectFn = Object.assign(
				() => {
					effectRunCount++;
					const _ = myState.value;
				},
				{ _element: element }
			);

			effect(effectFn);
			expect(effectRunCount).toBe(1);

			// Now simulate element removal (disconnectedCallback)
			// In real usage, JayJsElement calls subscriptionRegistry.cleanupElement
			// But effect() doesn't return a cleanup function...

			effectRunCount = 0;
			myState.set(5);

			// Effect still runs even with element attached
			// Because just having _element doesn't auto-cleanup
			expect(effectRunCount).toBe(1);
		});
	});
});

describe("Potential Solutions", () => {
	it("WORKAROUND: Using state.unsub() manually with known hash", () => {
		// This is NOT a practical solution, just demonstrating it's possible
		const myState = state(0);
		let effectRunCount = 0;

		// We can use sub directly instead of effect
		const subscriptionId = "my-manual-effect";
		myState.sub(subscriptionId, () => {
			effectRunCount++;
		});

		myState.set(1);
		expect(effectRunCount).toBe(1);

		// Now we can unsubscribe!
		myState.unsub(subscriptionId);

		effectRunCount = 0;
		myState.set(2);

		// No longer runs!
		expect(effectRunCount).toBe(0);
	});

	it("WORKAROUND: Using state.clear() for global cleanup", () => {
		const myState = state(0);
		let effectRunCount = 0;

		effect(() => {
			effectRunCount++;
			const _ = myState.value;
		});

		myState.set(1);
		expect(effectRunCount).toBe(2); // 1 initial + 1 from set

		// Clear all subscriptions
		myState.clear(myState.get()); // Keep current value

		effectRunCount = 0;
		myState.set(2);

		// No effects run after clear
		expect(effectRunCount).toBe(0);
	});
});
