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

const lifetime = 24 * 60 * 60 * 1000;

export function savedDestination() {
	const value = localStorage.getItem(key);
	if (!value) return null;

	// Legacy destinations have no timestamp. Keep them available for review only.
	if (!value.startsWith("{")) {
		const url = parseDestination(value);
		return url && { url, active: false };
	}

	let record: unknown;
	try {
		record = JSON.parse(value);
	} catch {
		return null;
	}
	if (
		!record ||
		typeof record !== "object" ||
		!("url" in record) ||
		typeof record.url !== "string"
	)
		return null;
	const url = parseDestination(record.url);
	if (!url) return null;
	const savedAt =
		"savedAt" in record && typeof record.savedAt === "number" ? record.savedAt : NaN;
	const age = Date.now() - savedAt;
	return { url, active: age >= 0 && age < lifetime };
}

export function readDestination(): URL | null {
	const saved = savedDestination();
	return saved?.active ? saved.url : null;
}

export function saveDestination(url: URL | null) {
	if (url) localStorage.setItem(key, JSON.stringify({ url: url.href, savedAt: Date.now() }));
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
