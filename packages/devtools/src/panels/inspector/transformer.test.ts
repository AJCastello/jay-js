/**
 * Testes do Transformer JSX para Inspector Panel
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
	transformJsxSource,
	shouldTransformFile,
	isJayJsComponent,
	getLineAndColumn,
	JAYJS_KNOWN_COMPONENTS,
} from "./transformer.js";

describe("Inspector Transformer", () => {
	describe("isJayJsComponent", () => {
		const defaultOptions = {
			detectJsx: true,
			detectFactoryFunctions: true,
			knownComponents: [...JAYJS_KNOWN_COMPONENTS],
			detectCustomComponents: true,
		};

		it("deve reconhecer componentes conhecidos do Jay JS", () => {
			expect(isJayJsComponent("Box", defaultOptions)).toBe(true);
			expect(isJayJsComponent("Button", defaultOptions)).toBe(true);
			expect(isJayJsComponent("Typography", defaultOptions)).toBe(true);
			expect(isJayJsComponent("Input", defaultOptions)).toBe(true);
		});

		it("deve reconhecer componentes customizados em PascalCase", () => {
			expect(isJayJsComponent("MyComponent", defaultOptions)).toBe(true);
			expect(isJayJsComponent("UserCard", defaultOptions)).toBe(true);
			expect(isJayJsComponent("NavBar", defaultOptions)).toBe(true);
		});

		it("deve rejeitar elementos HTML nativos (lowercase)", () => {
			expect(isJayJsComponent("div", defaultOptions)).toBe(false);
			expect(isJayJsComponent("span", defaultOptions)).toBe(false);
			expect(isJayJsComponent("button", defaultOptions)).toBe(false);
		});

		it("deve rejeitar constantes ALL_CAPS", () => {
			expect(isJayJsComponent("API", defaultOptions)).toBe(false);
			expect(isJayJsComponent("URL", defaultOptions)).toBe(false);
		});

		it("deve respeitar a opção detectCustomComponents", () => {
			const optionsNoCustom = { ...defaultOptions, detectCustomComponents: false };
			expect(isJayJsComponent("Box", optionsNoCustom)).toBe(true); // conhecido
			expect(isJayJsComponent("MyComponent", optionsNoCustom)).toBe(false); // customizado
		});
	});

	describe("getLineAndColumn", () => {
		it("deve calcular linha e coluna corretamente", () => {
			const source = "linha1\nlinha2\nlinha3";

			// Posição 0 = início do arquivo
			expect(getLineAndColumn(source, 0)).toEqual({ line: 1, column: 1 });

			// Posição 7 = início da segunda linha
			expect(getLineAndColumn(source, 7)).toEqual({ line: 2, column: 1 });

			// Posição 14 = início da terceira linha
			expect(getLineAndColumn(source, 14)).toEqual({ line: 3, column: 1 });
		});

		it("deve calcular coluna dentro da linha", () => {
			const source = "const x = 5;";
			expect(getLineAndColumn(source, 6)).toEqual({ line: 1, column: 7 });
		});
	});

	describe("shouldTransformFile", () => {
		it("deve aceitar arquivos TSX/JSX", () => {
			expect(shouldTransformFile("/src/App.tsx")).toBe(true);
			expect(shouldTransformFile("/src/Component.jsx")).toBe(true);
		});

		it("deve rejeitar arquivos TS/JS puros (sem JSX)", () => {
			expect(shouldTransformFile("/src/utils.ts")).toBe(false);
			expect(shouldTransformFile("/src/helpers.js")).toBe(false);
		});

		it("deve rejeitar arquivos de teste", () => {
			expect(shouldTransformFile("/src/App.test.tsx")).toBe(false);
			expect(shouldTransformFile("/src/Component.spec.jsx")).toBe(false);
		});

		it("deve rejeitar node_modules", () => {
			expect(shouldTransformFile("/node_modules/package/index.jsx")).toBe(false);
		});

		it("deve rejeitar arquivos do devtools", () => {
			expect(shouldTransformFile("/@jay-js/devtools/runtime.jsx")).toBe(false);
			expect(shouldTransformFile("/packages/devtools/src/index.tsx")).toBe(false);
		});

		it("deve rejeitar arquivos compilados (dist/build/out)", () => {
			expect(shouldTransformFile("/packages/system/dist/core/base.js")).toBe(false);
			expect(shouldTransformFile("/build/App.js")).toBe(false);
			expect(shouldTransformFile("/out/Component.js")).toBe(false);
		});

		it("deve rejeitar outros tipos de arquivo", () => {
			expect(shouldTransformFile("/src/styles.css")).toBe(false);
			expect(shouldTransformFile("/src/config.json")).toBe(false);
			expect(shouldTransformFile("/src/README.md")).toBe(false);
		});
	});

	describe("transformJsxSource - JSX Elements", () => {
		it("deve detectar e instrumentar JSX elements simples", () => {
			const source = `
function App() {
	return <Box>Hello</Box>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(1);
			expect(result.detectedComponents).toHaveLength(1);
			expect(result.detectedComponents[0]).toMatchObject({
				name: "Box",
				isJsx: true,
			});
			// JSX usa dataset={{ }}, a sintaxe do Jay JS
			expect(result.code).toContain("dataset={{ jayjsComponent:");
			expect(result.code).toContain("jayjsFile:");
		});

		it("deve detectar múltiplos JSX elements", () => {
			const source = `
function App() {
	return (
		<Box>
			<Button>Click me</Button>
			<Typography>Hello</Typography>
		</Box>
	);
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(3);
			expect(result.detectedComponents).toHaveLength(3);
			// Verificar que todos os componentes têm dataset
			expect(result.code).toContain('<Box dataset={{ jayjsComponent: "Box"');
			expect(result.code).toContain('<Button dataset={{ jayjsComponent: "Button"');
			expect(result.code).toContain('<Typography dataset={{ jayjsComponent: "Typography"');
		});

		it("deve detectar elementos HTML nativos por default", () => {
			const source = `
function App() {
	return <div><span>Hello</span></div>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(2);
			expect(result.code).toContain('<div dataset={{ jayjsComponent: "div"');
			expect(result.code).toContain('<span dataset={{ jayjsComponent: "span"');
		});

		it("deve ignorar elementos HTML nativos quando detectHtmlElements=false", () => {
			const source = `
function App() {
	return <div><span>Hello</span></div>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx", {
				detectHtmlElements: false,
			});

			expect(result.code).toBeNull();
			expect(result.componentsCount).toBe(0);
		});

		it("deve detectar componentes com props", () => {
			const source = `
function App() {
	return <Button onClick={() => {}}>Click</Button>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(1);
			expect(result.detectedComponents[0].name).toBe("Button");
			// O dataset deve estar após o nome do componente
			expect(result.code).toContain('<Button dataset={{ jayjsComponent: "Button"');
		});

		it("deve detectar componentes self-closing", () => {
			const source = `
function App() {
	return <Input placeholder="Enter text" />;
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(1);
			expect(result.detectedComponents[0].name).toBe("Input");
			expect(result.code).toContain('<Input dataset={{ jayjsComponent: "Input"');
		});
	});

	describe("transformJsxSource - Factory Functions", () => {
		it("deve detectar factory functions simples", () => {
			const source = `
function App() {
	return Box({ children: "Hello" });
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(1);
			expect(result.detectedComponents[0]).toMatchObject({
				name: "Box",
				isJsx: false,
			});
		});

		it("deve detectar factory functions aninhadas", () => {
			const source = `
function App() {
	return Box({
		children: Button({ children: "Click" })
	});
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(2);
		});
	});

	describe("transformJsxSource - Mixed JSX and Factory Functions", () => {
		it("deve detectar ambos JSX e factory functions no mesmo arquivo", () => {
			const source = `
function App() {
	const header = Box({ children: "Header" });
	return <Section>{header}</Section>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx", {
				detectJsx: true,
				detectFactoryFunctions: true,
			});

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(2);

			const jsxComponents = result.detectedComponents.filter(c => c.isJsx);
			const factoryComponents = result.detectedComponents.filter(c => !c.isJsx);

			expect(jsxComponents).toHaveLength(1);
			expect(factoryComponents).toHaveLength(1);
		});
	});

	describe("transformJsxSource - Options", () => {
		it("deve respeitar detectJsx = false", () => {
			const source = `
function App() {
	return <Box>Hello</Box>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx", {
				detectJsx: false,
			});

			expect(result.code).toBeNull();
			expect(result.componentsCount).toBe(0);
		});

		it("deve respeitar detectFactoryFunctions = false", () => {
			const source = `
function App() {
	return Box({ children: "Hello" });
}`;
			const result = transformJsxSource(source, "/src/App.tsx", {
				detectFactoryFunctions: false,
			});

			expect(result.code).toBeNull();
			expect(result.componentsCount).toBe(0);
		});
	});

	describe("transformJsxSource - Sourcemap", () => {
		it("deve gerar sourcemap quando há transformação", () => {
			const source = `
function App() {
	return <Box>Hello</Box>;
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.map).toBeDefined();
		});

		it("não deve gerar sourcemap quando não há transformação", () => {
			const source = `
function App() {
	return "Hello";
}`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).toBeNull();
			expect(result.map).toBeUndefined();
		});
	});

	describe("transformJsxSource - Validation", () => {
		it("deve gerar código válido", () => {
			const source = `
import { Box, Button } from "@jay-js/ui";

function App() {
	return (
		<Box className="container">
			<Button onClick={() => console.log("clicked")}>
				Click me
			</Button>
		</Box>
	);
}

export default App;`;
			const result = transformJsxSource(source, "/src/App.tsx");

			expect(result.code).not.toBeNull();
			expect(result.componentsCount).toBe(2);

			// O código transformado deve conter dataset
			expect(result.code).toContain('jayjsComponent: "Box"');
			expect(result.code).toContain('jayjsComponent: "Button"');

			// O código transformado deve ser parseable
			expect(() => {
				// Import dinâmico para não falhar se babel não estiver disponível
				const { parse } = require("@babel/parser");
				parse(result.code!, {
					sourceType: "module",
					plugins: ["typescript", "jsx"],
				});
			}).not.toThrow();
		});
	});
});
