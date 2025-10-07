import { parseCode } from "../src/parser/ast-parser.js";
import { transformAST } from "../src/transformer/transform.js";

describe("Plugin Transform - Basic Tests", () => {
	describe("className transformation", () => {
		it("should transform className with state.value", () => {
			const input = `
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function Component() {
  const classTest = State("bg-red-500");

  return Box({
    className: classTest.value
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain("Values");
			expect(result.code).toContain("classTest.value");
			expect(result.code).toContain('className: Values(() => classTest.value)');
		});

		it("should NOT transform className without state.value", () => {
			const input = `
import { Box } from "@jay-js/elements";

export function Component() {
  return Box({
    className: "bg-red-500"
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).not.toContain("Values");
			expect(result.code).toContain('className: "bg-red-500"');
		});

		it("should transform className with conditional expression", () => {
			const input = `
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function Component() {
  const isDark = State(false);

  return Box({
    className: isDark.value ? "dark" : "light"
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain("Values");
			expect(result.code).toContain('isDark.value ? "dark" : "light"');
		});
	});

	describe("children transformation", () => {
		it("should transform children with template literal", () => {
			const input = `
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function Component() {
  const personAge = State(20);

  return Box({
    children: \`Idade: \${personAge.value}\`
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain("Values");
			expect(result.code).toContain("personAge.value");
			expect(result.code).toContain('children: Values(() =>');
		});

		it("should NOT transform children without state.value", () => {
			const input = `
import { Box } from "@jay-js/elements";

export function Component() {
  return Box({
    children: "Hello World"
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).not.toContain("Values");
			expect(result.code).toContain('children: "Hello World"');
		});

		it("should transform children with multiple states", () => {
			const input = `
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function Component() {
  const firstName = State("John");
  const lastName = State("Doe");

  return Box({
    children: \`\${firstName.value} \${lastName.value}\`
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain("Values");
			expect(result.code).toContain("firstName.value");
			expect(result.code).toContain("lastName.value");
		});
	});

	describe("combined transformation", () => {
		it("should transform both className and children", () => {
			const input = `
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function Component() {
  const personAge = State(20);
  const classTest = State("bg-red-500");

  return Box({
    className: classTest.value,
    children: \`Idade: \${personAge.value}\`
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain("Values");
			expect(result.code).toContain('className: Values(() => classTest.value)');
			expect(result.code).toContain('children: Values(() =>');
			expect(result.code).toContain("personAge.value");
		});
	});

	describe("Values import injection", () => {
		it("should add Values to existing @jay-js/system import", () => {
			const input = `
import { Box } from "@jay-js/elements";
import { State } from "@jay-js/system";

export function Component() {
  const personAge = State(20);

  return Box({
    children: \`Idade: \${personAge.value}\`
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain('import { State, Values } from "@jay-js/system"');
		});

		it("should create new import if @jay-js/system doesn't exist", () => {
			const input = `
import { Box } from "@jay-js/elements";

const personAge = {
  value: 20
};

export function Component() {
  return Box({
    children: \`Idade: \${personAge.value}\`
  });
}
`;

			const ast = parseCode(input, "test.ts");
			expect(ast).not.toBeNull();

			const result = transformAST(ast!, false);

			expect(result.code).toContain('import { Values } from "@jay-js/system"');
		});
	});
});
