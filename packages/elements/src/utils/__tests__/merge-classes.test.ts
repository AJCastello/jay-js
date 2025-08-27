import { mergeClasses } from "../merge-classes";

describe("mergeClasses", () => {
	it("should merge multiple class strings", () => {
		// Act
		const result = mergeClasses("btn", "btn-primary", "text-white");

		// Assert
		expect(result).toBe("btn btn-primary text-white");
	});

	it("should filter out falsy values", () => {
		// Act
		const result = mergeClasses("btn", undefined, "btn-primary", undefined, "text-white");

		// Assert
		expect(result).toBe("btn btn-primary text-white");
	});

	it("should handle no arguments", () => {
		// Act
		const result = mergeClasses();

		// Assert
		expect(result).toBe("");
	});

	it("should handle only undefined values", () => {
		// Act
		const result = mergeClasses(undefined, undefined);

		// Assert
		expect(result).toBe("");
	});

	it("should resolve Tailwind conflicts", () => {
		// Act
		const result = mergeClasses("p-2", "p-4", "text-red-500", "text-blue-500");

		// Assert
		// tailwind-merge should keep the last conflicting class
		expect(result).toBe("p-4 text-blue-500");
	});

	it("should preserve non-conflicting classes", () => {
		// Act
		const result = mergeClasses("p-2", "m-4", "rounded", "bg-blue-500");

		// Assert
		expect(result).toBe("p-2 m-4 rounded bg-blue-500");
	});

	it("should handle conditional classes", () => {
		// Arrange
		const isActive = true;
		const isDisabled = false;

		// Act
		const result = mergeClasses("btn", isActive && "btn-active", isDisabled && "btn-disabled", "text-white");

		// Assert
		expect(result).toBe("btn btn-active text-white");
	});
});
