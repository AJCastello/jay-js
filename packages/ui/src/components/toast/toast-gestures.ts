type SwipeState = {
	startX: number;
	startY: number;
	currentX: number;
	currentY: number;
	startTime: number;
	isDragging: boolean;
	initialTouchX: number;
	initialTouchY: number;
};

const SWIPE_THRESHOLD = 100;
const VELOCITY_THRESHOLD = 0.5;
const RESISTANCE_FACTOR = 0.6;

export function setupSwipeHandlers(element: HTMLElement, onDismiss: () => void): () => void {
	const swipeState: SwipeState = {
		startX: 0,
		startY: 0,
		currentX: 0,
		currentY: 0,
		startTime: 0,
		isDragging: false,
		initialTouchX: 0,
		initialTouchY: 0,
	};

	let rafId: number | null = null;

	function applyTransform(x: number, opacity: number) {
		element.style.transform = `translateX(${x}px)`;
		element.style.opacity = opacity.toString();
	}

	function calculateResistance(delta: number): number {
		return delta * RESISTANCE_FACTOR;
	}

	function handleStart(clientX: number, clientY: number) {
		swipeState.startX = clientX;
		swipeState.startY = clientY;
		swipeState.initialTouchX = clientX;
		swipeState.initialTouchY = clientY;
		swipeState.currentX = clientX;
		swipeState.currentY = clientY;
		swipeState.startTime = Date.now();
		swipeState.isDragging = true;

		element.style.transition = "none";
	}

	function handleMove(clientX: number, clientY: number) {
		if (!swipeState.isDragging) return;

		swipeState.currentX = clientX;
		swipeState.currentY = clientY;

		const deltaX = clientX - swipeState.startX;
		const deltaY = Math.abs(clientY - swipeState.startY);

		if (deltaY > 10 && Math.abs(deltaX) < deltaY) {
			return;
		}

		if (rafId) {
			cancelAnimationFrame(rafId);
		}

		rafId = requestAnimationFrame(() => {
			const resistedDelta = calculateResistance(deltaX);
			const opacity = 1 - Math.abs(deltaX) / 400;
			applyTransform(resistedDelta, Math.max(0.3, opacity));
		});
	}

	function handleEnd() {
		if (!swipeState.isDragging) return;

		swipeState.isDragging = false;

		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}

		const deltaX = swipeState.currentX - swipeState.startX;
		const deltaTime = Date.now() - swipeState.startTime;
		const velocity = Math.abs(deltaX) / deltaTime;

		const shouldDismiss =
			Math.abs(deltaX) > SWIPE_THRESHOLD || (velocity > VELOCITY_THRESHOLD && Math.abs(deltaX) > 50);

		if (shouldDismiss) {
			const direction = deltaX > 0 ? 1 : -1;
			element.style.transition = "transform 0.2s ease-out, opacity 0.2s ease-out";
			applyTransform(direction * 400, 0);

			setTimeout(() => {
				onDismiss();
			}, 200);
		} else {
			element.style.transition = "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out";
			applyTransform(0, 1);

			setTimeout(() => {
				element.style.transition = "";
			}, 300);
		}
	}

	const onTouchStart = (e: TouchEvent) => {
		const touch = e.touches[0];
		if (touch) {
			handleStart(touch.clientX, touch.clientY);
		}
	};

	const onTouchMove = (e: TouchEvent) => {
		const touch = e.touches[0];
		if (touch && swipeState.isDragging) {
			e.preventDefault();
			handleMove(touch.clientX, touch.clientY);
		}
	};

	const onTouchEnd = () => {
		handleEnd();
	};

	const onMouseDown = (e: MouseEvent) => {
		if (e.button !== 0) return;
		const target = e.target as HTMLElement;
		if (target.closest("button, a, [role='button'], input, select, textarea")) return;
		handleStart(e.clientX, e.clientY);
	};

	const onMouseMove = (e: MouseEvent) => {
		if (swipeState.isDragging) {
			e.preventDefault();
			handleMove(e.clientX, e.clientY);
		}
	};

	const onMouseUp = () => {
		handleEnd();
	};

	element.addEventListener("touchstart", onTouchStart, { passive: true });
	element.addEventListener("touchmove", onTouchMove, { passive: false });
	element.addEventListener("touchend", onTouchEnd);
	element.addEventListener("mousedown", onMouseDown);
	document.addEventListener("mousemove", onMouseMove);
	document.addEventListener("mouseup", onMouseUp);

	return () => {
		element.removeEventListener("touchstart", onTouchStart);
		element.removeEventListener("touchmove", onTouchMove);
		element.removeEventListener("touchend", onTouchEnd);
		element.removeEventListener("mousedown", onMouseDown);
		document.removeEventListener("mousemove", onMouseMove);
		document.removeEventListener("mouseup", onMouseUp);

		if (rafId) {
			cancelAnimationFrame(rafId);
		}
	};
}
