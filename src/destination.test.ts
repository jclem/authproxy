import { describe, expect, it } from "vite-plus/test";
import { parseDestination, callbackTarget } from "./destination";

describe("destination", () => {
	it.each(["https://preview.example/callback", "http://localhost:5173/cb"])(
		"allows %s",
		(value) => {
			expect(parseDestination(value)?.href).toBe(value);
		},
	);
	it.each([
		"",
		"/redirect",
		"javascript:alert(1)",
		"data:text/html,abc",
		"https://user:pass@example.com",
	])("rejects %s", (value) => {
		expect(parseDestination(value)).toBeNull();
	});
	it("preserves existing parameters and encoded OAuth values", () => {
		const url = new URL("https://preview.example/cb?tenant=a%20b#route");
		const result = callbackTarget(url, {
			search: "?code=x%2By&state=abc&scope=a&scope=b",
			hash: "",
		});
		expect(result.href).toBe(
			"https://preview.example/cb?tenant=a%20b&code=x%2By&state=abc&scope=a&scope=b#route",
		);
	});
	it("forwards provider errors and replaces an existing fragment", () => {
		const result = callbackTarget(new URL("http://localhost:3000/#old"), {
			search: "?error=access_denied",
			hash: "#state=abc",
		});
		expect(result.href).toBe("http://localhost:3000/?error=access_denied#state=abc");
	});
});
