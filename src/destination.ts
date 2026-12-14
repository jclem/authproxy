const key = "redirectUrl";

export function parseDestination(value: string): URL | null {
	const url = URL.parse(value);
	if (!url || url.username || url.password) return null;
	if (url.protocol === "https:") return url;
	if (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
		return url;
	}
	return null;
}

export function readDestination(): URL | null {
	return parseDestination(localStorage.getItem(key) ?? "");
}

export function saveDestination(url: URL | null) {
	if (url) localStorage.setItem(key, url.href);
	else localStorage.removeItem(key);
}

export class DuplicateParameterError extends Error {}

const singleValueParameters = new Set([
	"code",
	"state",
	"iss",
	"error",
	"error_description",
	"error_uri",
	"access_token",
	"id_token",
	"token_type",
	"expires_in",
	"refresh_token",
	"response",
]);

function checkParameters(target: URL) {
	const seen = new Set<string>();
	// Inspect decoded names without reserializing the provider's values.
	for (const params of [target.searchParams, new URLSearchParams(target.hash.slice(1))]) {
		for (const name of params.keys()) {
			if (!singleValueParameters.has(name)) continue;
			if (seen.has(name)) throw new DuplicateParameterError();
			seen.add(name);
		}
	}
}

export function callbackTarget(destination: URL, callback: Pick<Location, "search" | "hash">) {
	const target = new URL(destination);
	// Keep the provider's query encoding and repeated parameters intact.
	if (callback.search) {
		target.search = target.search
			? target.search + "&" + callback.search.slice(1)
			: callback.search;
	}
	if (callback.hash) target.hash = callback.hash;
	checkParameters(target);
	return target;
}
