import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { readDestination, savedDestination, saveDestination } from "./destination";

const url = new URL("https://preview.example/cb");
const now = Date.UTC(2026, 10, 1);
const day = 86_400_000;
let value: string | null;

beforeEach(() => {
	vi.useFakeTimers();
	vi.setSystemTime(now);
	value = null;
	vi.stubGlobal("localStorage", {
		getItem: () => value,
		setItem: (_key: string, item: string) => {
			value = item;
		},
		removeItem: () => {
			value = null;
		},
	});
});

afterEach(() => {
	vi.unstubAllGlobals();
	vi.useRealTimers();
});

it("expires exactly 24 hours after saving, even if used recently", () => {
	saveDestination(url);
	vi.setSystemTime(now + day - 1);
	expect(readDestination()?.href).toBe(url.href);
	vi.setSystemTime(now + day);
	expect(readDestination()).toBeNull();
	expect(savedDestination()?.url.href).toBe(url.href);
	saveDestination(null);
	expect(savedDestination()).toBeNull();
});

it("requires explicit re-saving of legacy destinations", () => {
	value = url.href;
	expect(readDestination()).toBeNull();
	expect(savedDestination()?.url.href).toBe(url.href);
	saveDestination(url);
	expect(readDestination()?.href).toBe(url.href);
});

it.each([
	"{",
	"{}",
	JSON.stringify({ url: url.href }),
	JSON.stringify({ url: url.href, savedAt: now + 1 }),
	JSON.stringify({ url: "file:///callback", savedAt: now }),
])("fails closed for %s", (item) => {
	value = item;
	expect(readDestination()).toBeNull();
});
