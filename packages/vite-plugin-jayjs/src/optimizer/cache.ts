import { createHash } from "node:crypto";

const transformCache = new Map<string, string>();

export function generateHash(content: string): string {
	return createHash("md5").update(content).digest("hex");
}

export function getCachedTransform(key: string): string | undefined {
	return transformCache.get(key);
}

export function setCachedTransform(key: string, value: string): void {
	transformCache.set(key, value);
}

export function clearCache(): void {
	transformCache.clear();
}

export function getCacheSize(): number {
	return transformCache.size;
}
