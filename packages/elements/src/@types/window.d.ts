declare global {
	interface Window {
		__jayjs_debug__?: (element: HTMLElement, metadata: any) => void;
	}
}

export {};
