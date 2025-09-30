import { uniKey } from "../utils/uni-key.js";
import { TBaseTagMap, TBase, TLifecycleElement, TStyle } from "./base.types.js";
import { registerJayJsElement } from "./jay-js-element.js";

/**
 * Properties that support automatic reactive binding
 */
const REACTIVE_PROPERTIES = ['className', 'textContent', 'innerHTML', 'value', 'checked', 'disabled', 'hidden', 'title', 'placeholder', 'src', 'href'];

/**
 * Checks if a value is a reactive function and applies it to the element
 */
function applyReactiveProperty(element: HTMLElement, propName: string, value: any): boolean {
	if (typeof value === "function") {
		// Check for Values() pattern (_set_value_effect)
		if (value.name.includes("_set_value_effect")) {
			value(element, propName);
			return true;
		}

		// Check for auto-reactive pattern (__isAutoReactive)
		if ((value as any).__isAutoReactive || value.name.includes("_auto_reactive_value")) {
			const result = value(element, propName);
			// Set initial value
			if (propName === 'style' && typeof result === 'object') {
				Object.assign((element as any).style, result);
			} else {
				(element as any)[propName] = result;
			}
			return true;
		}
	}

	return false;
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
		if (!applyReactiveProperty(base, "className", className)) {
			base.className = className;
		}
	}

	listeners &&
		Object.entries(listeners).forEach(([key, value]) => {
			base.addEventListener(key, value as EventListener);
		});

	if (style) {
		// Check if style itself is reactive
		if (!applyReactiveProperty(base, "style", style)) {
			// Apply individual style properties
			Object.entries(style).forEach(([key, value]: [string, any]) => {
				if (key === "parentRule" || key === "length") return;
				base.style[key as keyof TStyle] = value;
			});
		}
	}

	dataset &&
		Object.entries(dataset).forEach(([key, value]) => {
			base.dataset[key] = value as string;
		});


	if (children) {
		if (children instanceof Promise) {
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
			try {
				// Check if this property supports reactive binding
				if (REACTIVE_PROPERTIES.includes(key) && !applyReactiveProperty(base, key, value)) {
					(base as any)[key] = value;
				} else if (!REACTIVE_PROPERTIES.includes(key)) {
					// For non-reactive properties, set directly
					(base as any)[key] = value;
				}
			} catch (error) {
				if (error instanceof TypeError) {
					console.warn(`JayJS: Cannot set property "${key}" of type "${typeof value}" to "${value}".`);
					throw error;
				}
			}
		});

	// Development-only: Register element with inspector if available
	// if (process.env.NODE_ENV === "development" && typeof window !== "undefined" && window.__jayjs_debug__) {
	// 	// Get caller information for better debugging (fallback metadata)
	// 	const metadata = {
	// 		component: (tag || "div").charAt(0).toUpperCase() + (tag || "div").slice(1),
	// 		file: "unknown",
	// 		line: 0,
	// 		column: 0,
	// 	};

	// 	try {
	// 		window.__jayjs_debug__(base, metadata);
	// 	} catch (error) {
	// 		// Silently ignore inspector errors in production-like scenarios
	// 		console.debug("Inspector registration failed:", error);
	// 	}
	// }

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
