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

const copyLabel = copy.innerHTML;
let copyTimer: number;
function refresh() {
	try {
		const url = readDestination();
		clear.disabled = !url;
		current.textContent = url?.href ?? current.dataset.empty!;
		if (url) current.href = url.href;
		else current.removeAttribute("href");
	} catch {
		status.textContent = "Allow site storage in this browser to save a destination.";
	}
}

let messageTimer: number;
function update(url: URL | null) {
	try {
		saveDestination(url);
		form.reset();
		refresh();
		clearTimeout(messageTimer);
		messageTimer = window.setTimeout(() => {
			status.textContent = "";
		}, 2200);
		status.textContent = url ? "Destination saved." : "Destination cleared.";
	} catch {
		status.textContent =
			"Could not change the destination. Check your browser storage settings.";
	}
}

input.addEventListener("input", () => {
	status.textContent = "";
});
input.addEventListener("input", () => input.setCustomValidity(""));
form.addEventListener("submit", (event) => {
	event.preventDefault();
	const url = parseDestination(input.value);
	if (!url) {
		input.setCustomValidity(
			"Enter an HTTPS URL without credentials. HTTP is allowed only on localhost, 127.0.0.1 or [::1].",
		);
		input.reportValidity();
		return;
	}
	update(url);
});

// Only allow input once the browser's default form submission is intercepted.
input.disabled = false;
form.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled = false;

clear.addEventListener("click", () => update(null));
copy.addEventListener("click", async () => {
	try {
		await navigator.clipboard.writeText(callback.textContent.trim());
		clearTimeout(copyTimer);
		copy.textContent = "Copied";
		status.textContent = "Callback URL copied.";
		copy.setAttribute("aria-label", "Copied");
		copyTimer = window.setTimeout(() => {
			copy.innerHTML = copyLabel;
			copy.setAttribute("aria-label", "Copy callback URL");
			if (status.textContent === "Callback URL copied.") status.textContent = "";
		}, 1800);
	} catch {
		status.textContent = "Select the callback URL and copy it manually.";
	}
});

window.addEventListener("storage", refresh);
window.addEventListener("pageshow", refresh);
refresh();
