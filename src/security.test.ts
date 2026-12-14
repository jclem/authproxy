import { afterEach, expect, it, vi } from "vite-plus/test";
import { callbackTarget, parseDestination, readDestination, saveDestination } from "./destination";

afterEach(() => vi.unstubAllGlobals());

it.each([
	"//preview.example/callback",
	"file:///callback",
	"blob:https://preview.example/id",
	"JaVaScRiPt:void(0)",
	"https://user@preview.example/",
	"https://:password@preview.example/",
	"https://user%40example.org@preview.example/",
])("revalidates untrusted input and stored URLs (%s)", (value) => {
	vi.stubGlobal("localStorage", { getItem: () => value });
	expect(parseDestination(value)).toBeNull();
	expect(readDestination()).toBeNull();
});

it("keeps the trusted origin and path even with URL-like callback values", () => {
	const saved = "https://preview.example:8443/auth?tenant=one%20two";
	const destination = new URL(saved);
	const search = "?next=//other.example/&state=x%26y%3Dz&code=a%2Bb";
	const hash = "#https://other.example/";
	const result = callbackTarget(destination, { search, hash });
	expect(result.href).toBe(saved + "&" + search.slice(1) + hash);
	expect(destination.href).toBe(saved);
});

it("does not persist provider data and clears the saved destination on request", () => {
	const storage = new Map<string, string>();
	vi.stubGlobal("localStorage", {
		getItem: (key: string) => storage.get(key) ?? null,
		setItem: (key: string, value: string) => storage.set(key, value),
		removeItem: (key: string) => storage.delete(key),
	});
	const url = new URL("https://preview.example/cb");
	saveDestination(url);
	expect(readDestination()?.href).toBe(url.href);
	const before = new Map(storage);
	callbackTarget(readDestination()!, { search: "?code=demo", hash: "#state=test" });
	expect(storage).toEqual(before);
	saveDestination(null);
	expect(readDestination()).toBeNull();
	expect(storage.size).toBe(0);
});
