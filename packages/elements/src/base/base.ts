import { uniKey } from "../utils/uni-key.js";
import { TBaseTagMap, TBase, TLifecycleElement, TStyle } from "./base.types.js";
import { registerJayJsElement } from "./jay-js-element.js";

function isReactiveValue(value: any): boolean {
	return typeof value === "function" && (value as Function).name.includes("_set_value_effect");
}

class ReactiveChildrenContainer {
	private element: HTMLElement;
	private currentNodes: Node[] = [];

	constructor(element: HTMLElement) {
		this.element = element;
	}

	set children(value: any) {
		this.currentNodes.forEach(node => {
			if (node.parentNode === this.element) {
				this.element.removeChild(node);
			}
		});
		this.currentNodes = [];

		if (value === null || value === undefined || value === false) {
			return;
		}

		if (typeof value === "string") {
			const textNode = document.createTextNode(value);
			this.element.appendChild(textNode);
			this.currentNodes.push(textNode);
		} else if (Array.isArray(value)) {
			value.forEach((child) => {
				if (child && typeof child !== "boolean") {
					if (typeof child === "string") {
						const textNode = document.createTextNode(child);
						this.element.appendChild(textNode);
						this.currentNodes.push(textNode);
					} else if (child instanceof Node) {
						this.element.appendChild(child);
						this.currentNodes.push(child);
					}
				}
			});
		} else if (value instanceof Node) {
			this.element.appendChild(value);
			this.currentNodes.push(value);
		}
	}

	get children() {
		return this.currentNodes;
	}
}

export function Base<T extends TBaseTagMap = "div">(
	{ id, tag, ref, style, children, dataset, className, listeners, onmount, onunmount, ...props }: TBase<T> = { tag: "div" },
): HTMLElementTagNameMap[T] {

	const hasLifecycle = Boolean(onmount || onunmount);

	if (hasLifecycle) {
		registerJayJsElement(tag || "div");
	}

	let elementOptions = hasLifecycle ? { is: `jayjs-${tag || "div"}` } : undefined;

	const base = document.createElement(tag || "div", elementOptions);

	if (hasLifecycle) {
		const lyfercycleElement = base as unknown as TLifecycleElement
		if (onmount) lyfercycleElement.onmount = onmount;
		if (onunmount) lyfercycleElement.onunmount = onunmount;
	}

	ref && (ref.current = base);

	const elementId = id || uniKey();
	base.id = elementId;

	if (className) {
		if (isReactiveValue(className)) {
			(className as unknown as Function)(base, "className");
		} else {
			base.className = className as string;
		}
	}

	listeners &&
		Object.entries(listeners).forEach(([key, value]) => {
			base.addEventListener(key, value as EventListener);
		});

	style &&
		Object.entries(style).forEach(([key, value]: [string, any]) => {
			if (key === "parentRule" || key === "length") return;
			if (isReactiveValue(value)) {
				(value as unknown as Function)(base.style, key);
			} else {
				base.style[key as keyof TStyle] = value;
			}
		});

	dataset &&
		Object.entries(dataset).forEach(([key, value]) => {
			if (isReactiveValue(value)) {
				(value as unknown as Function)(base.dataset, key);
			} else {
				base.dataset[key] = value as string;
			}
		});


	if (children) {
		if (isReactiveValue(children)) {
			const reactiveContainer = new ReactiveChildrenContainer(base);
			(children as unknown as Function)(reactiveContainer, "children");
		} else if (children instanceof Promise) {
			const elementSlot = document.createElement("jayjs-lazy-slot");
			base.appendChild(elementSlot);
			children
				.then((resolvedChild) => {
					if (resolvedChild && typeof resolvedChild !== "boolean") {
						elementSlot.replaceWith(resolvedChild);
					}
				})
				.catch((error) => {
					console.error("Failed to resolve child promise:", error);
				});
		} else {
			if (Array.isArray(children)) {
				children.forEach((child) => {
					if (child) {
						if (typeof child !== "boolean") {
							appendChildToBase(base, child);
						}
					}
				});
			} else {
				if (typeof children !== "boolean") {
					appendChildToBase(base, children);
				}
			}
		}
	}

	props &&
		Object.entries(props).forEach(([key, value]) => {
			if (isReactiveValue(value)) {
				(value as unknown as Function)(base, key);
			} else {
				try {
					(base as any)[key] = value;
				} catch (error) {
					if (error instanceof TypeError) {
						console.warn(`JayJS: Cannot set property "${key}" of type "${typeof value}" to "${value}".`);
						throw error;
					}
				}
			}
		});

	return base as HTMLElementTagNameMap[T];
}

function appendChildToBase(
	base: HTMLElement,
	child: string | Node | boolean | null | undefined | Promise<string | Node | boolean | null | undefined>,
): void {
	if (child instanceof Promise) {
		const elementSlot = document.createElement("jayjs-lazy-slot");
		base.appendChild(elementSlot);
		child.then((resolvedChild) => {
			if (resolvedChild && typeof resolvedChild !== "boolean") {
				elementSlot.replaceWith(resolvedChild);
			}
		});
		return;
	}
	if (typeof child === "string") {
		base.appendChild(document.createTextNode(child));
		return;
	}
	if (child && typeof child !== "boolean") {
		base.appendChild(child);
	}
}
