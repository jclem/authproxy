import { expect, it } from "vite-plus/test";
import { callbackTarget, DuplicateParameterError } from "./destination";

it.each([
	["?code=old", "?code=new", ""],
	["", "?state=a&%73tate=b", ""],
	["?iss=one&iss=two", "", ""],
	["", "?state=a", "#state=b"],
	["#access_token=old", "?access_token=new", ""],
	["", "", "#id_token=a&id_token=b"],
	["", "?error=&error=denied", ""],
])("blocks ambiguous responses (%s, %s, %s)", (suffix, search, hash) => {
	const url = new URL("https://preview.example/cb" + suffix);
	expect(() => callbackTarget(url, { search, hash })).toThrow(DuplicateParameterError);
});

it("checks only the final fragment and preserves repeated application values", () => {
	const url = new URL("https://preview.example/cb?tag=a#state=old");
	const target = callbackTarget(url, { search: "?tag=b&scope=x&scope=y", hash: "#state=new" });
	expect(target.href).toBe("https://preview.example/cb?tag=a&tag=b&scope=x&scope=y#state=new");
});
