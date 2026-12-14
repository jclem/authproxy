import { parseDestination, readDestination, saveDestination } from "./destination";

const form = document.querySelector("form")!;
const input = document.querySelector("input")!;
const current = document.querySelector<HTMLAnchorElement>("#current")!;
const clear = document.querySelector<HTMLButtonElement>("#clear")!;
const copy = document.querySelector<HTMLButtonElement>("#copy")!;
const callback = document.querySelector<HTMLElement>("#callback")!;
const status = document.querySelector<HTMLElement>("#status")!;

if (import.meta.env.DEV) {
	callback.textContent = new URL("/redirect", location.origin).href;
}

function refresh() {
	try {
		const url = readDestination();
		clear.disabled = !url;
		current.textContent = url?.href ?? "<none>";
		if (url) current.href = url.href;
		else current.removeAttribute("href");
	} catch {
		status.textContent = "Allow site storage in this browser to save a destination.";
	}
}

function update(url: URL | null) {
	try {
		saveDestination(url);
		form.reset();
		refresh();
		status.textContent = "";
	} catch {
		status.textContent =
			"Could not change the destination. Check your browser storage settings.";
	}
}

input.addEventListener("input", () => input.setCustomValidity(""));
form.addEventListener("submit", (event) => {
	event.preventDefault();
	const url = parseDestination(input.value);
	if (!url) {
		input.setCustomValidity("Enter an HTTP or HTTPS URL without a username or password.");
		input.reportValidity();
		return;
	}
	update(url);
});

clear.addEventListener("click", () => update(null));
copy.addEventListener("click", async () => {
	try {
		await navigator.clipboard.writeText(callback.textContent.trim());
		copy.textContent = "✅";
		copy.setAttribute("aria-label", "Copied");
		status.textContent = "";
	} catch {
		status.textContent = "Select the callback URL and copy it manually.";
	}
});

window.addEventListener("storage", refresh);
window.addEventListener("pageshow", refresh);
refresh();
