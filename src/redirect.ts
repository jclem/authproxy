import { callbackTarget, DuplicateParameterError, readDestination } from "./destination";

const heading = document.querySelector<HTMLElement>("#message")!;
const countdown = document.querySelector<HTMLElement>("#countdown")!;
const panel = document.querySelector<HTMLElement>("#panel")!;
const link = document.querySelector<HTMLAnchorElement>("#target")!;
const cancel = document.querySelector<HTMLButtonElement>("#cancel")!;

function start() {
	const destination = readDestination();
	if (!destination) return;

	const target = callbackTarget(destination, location);
	link.textContent = target.href;
	link.href = target.href;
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
			try {
				if (readDestination()?.href === destination.href) {
					location.replace(target.href);
					return;
				}
			} catch {
				// Do not forward if storage became unavailable during the countdown.
			}
			stop();
			panel.hidden = true;
			heading.textContent = "Destination expired or changed. Review it and restart sign-in.";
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
