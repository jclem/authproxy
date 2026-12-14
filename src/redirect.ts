import { callbackTarget, DuplicateParameterError, readDestination } from "./destination";

const heading = document.querySelector<HTMLElement>("#message")!;
const countdown = document.querySelector<HTMLElement>("#countdown")!;
const panel = document.querySelector<HTMLElement>("#panel")!;
const preview = document.querySelector<HTMLElement>("#target")!;
const cancel = document.querySelector<HTMLButtonElement>("#cancel")!;

function start() {
	const { search, hash, pathname } = location;
	if (search || hash) {
		try {
			history.replaceState(null, "", pathname);
		} catch {
			heading.textContent = "Could not clear the callback URL. Close this tab and try again.";
			return;
		}
	}

	const destination = readDestination();
	if (!destination) return;

	const target = callbackTarget(destination, { search, hash });
	preview.textContent = destination.origin + destination.pathname;
	panel.hidden = false;
	heading.textContent = "You are being redirected to:";

	let remaining = 3;
	function render() {
		countdown.textContent = String(remaining);
	}
	render();
	const timer = window.setInterval(() => {
		remaining--;
		if (remaining === 0) {
			window.clearInterval(timer);
			location.replace(target.href);
		} else render();
	}, 1000);

	function stop() {
		window.clearInterval(timer);
		heading.textContent = "You were being redirected to:";
		countdown.hidden = true;
		cancel.hidden = true;
	}
	cancel.addEventListener("click", stop);
	window.addEventListener("pagehide", stop, { once: true });
	window.addEventListener("storage", stop);
}

try {
	start();
} catch (error) {
	heading.textContent =
		error instanceof DuplicateParameterError
			? "Duplicate OAuth parameters. Check your destination and restart sign-in."
			: "Could not read browser storage";
}
