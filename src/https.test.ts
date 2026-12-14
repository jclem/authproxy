import { afterEach, expect, it, vi } from "vite-plus/test";
import { parseDestination, readDestination } from "./destination";

afterEach(() => vi.unstubAllGlobals());

it.each(["localhost", "127.0.0.1", "[::1]"])("allows local HTTP on %s", (host) => {
	const url = "http://" + host + ":5173/callback";
	expect(parseDestination(url)?.href).toBe(url);
});

it.each([
	"preview.example",
	"localhost.example",
	"127.0.0.1.example",
	"192.168.1.1",
	"[::]",
	"user@localhost",
])("rejects entered and previously saved HTTP URLs on %s", (host) => {
	const value = "http://" + host + "/callback";
	vi.stubGlobal("localStorage", { getItem: () => value });
	expect(parseDestination(value)).toBeNull();
	expect(readDestination()).toBeNull();
});
