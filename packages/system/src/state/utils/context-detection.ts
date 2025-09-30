import { uniKey } from "../../utils/index.js";

/**
 * Detects if we're currently in a component property context
 * by analyzing the call stack and global component creation context
 */
export class ComponentContextDetector {
	private static instance: ComponentContextDetector;
	private isInComponentContext = false;
	private currentComponentId: string | null = null;
	private componentPropertyMap = new WeakMap<HTMLElement, Set<string>>();

	static getInstance(): ComponentContextDetector {
		if (!ComponentContextDetector.instance) {
			ComponentContextDetector.instance = new ComponentContextDetector();
		}
		return ComponentContextDetector.instance;
	}

	/**
	 * Marks the start of component creation context
	 */
	enterComponentContext(componentId?: string): void {
		this.isInComponentContext = true;
		this.currentComponentId = componentId || uniKey();
	}

	/**
	 * Marks the end of component creation context
	 */
	exitComponentContext(): void {
		this.isInComponentContext = false;
		this.currentComponentId = null;
	}

	/**
	 * Checks if we're currently in a component context
	 */
	isInComponent(): boolean {
		return this.isInComponentContext;
	}

	/**
	 * Gets the current component ID
	 */
	getCurrentComponentId(): string | null {
		return this.currentComponentId;
	}

	/**
	 * Registers a property as reactive for a specific element
	 */
	registerReactiveProperty(element: HTMLElement, propertyName: string): void {
		if (!this.componentPropertyMap.has(element)) {
			this.componentPropertyMap.set(element, new Set());
		}
		this.componentPropertyMap.get(element)!.add(propertyName);
	}

	/**
	 * Checks if a property is reactive for an element
	 */
	isReactiveProperty(element: HTMLElement, propertyName: string): boolean {
		return this.componentPropertyMap.get(element)?.has(propertyName) ?? false;
	}

	/**
	 * Generates a unique hash for element-property binding
	 */
	generatePropertyHash(element: HTMLElement, propertyName: string): string {
		const elementId = element.id || uniKey();
		return `${elementId}:${propertyName}:${Math.random().toString(36).slice(2, 9)}`;
	}

	/**
	 * Analyzes call stack to detect component creation patterns
	 */
	detectComponentFromStack(): boolean {
		try {
			const stack = new Error().stack;
			if (!stack) return false;

			// Look for patterns that indicate component creation
			const componentPatterns = [
				/Base\s*\(/,
				/Box\s*\(/,
				/Button\s*\(/,
				/Typography\s*\(/,
				/\w+Component\s*\(/,
				/jsx\s*\(/,
			];

			return componentPatterns.some(pattern => pattern.test(stack));
		} catch {
			return false;
		}
	}
}

/**
 * Properties that commonly need reactive binding
 */
export const REACTIVE_PROPERTIES = [
	'className',
	'textContent',
	'innerHTML',
	'value',
	'checked',
	'disabled',
	'hidden',
	'style',
	'title',
	'placeholder',
	'src',
	'href'
] as const;

/**
 * Checks if a property name is commonly reactive
 */
export function isReactivePropertyName(propName: string): boolean {
	return REACTIVE_PROPERTIES.includes(propName as any);
}

/**
 * Global detector instance
 */
export const contextDetector = ComponentContextDetector.getInstance();