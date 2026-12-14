import { defineConfig } from "vite-plus";

export default defineConfig({
	appType: "mpa",
	build: {
		rolldownOptions: {
			input: ["index.html", "redirect.html"],
		},
	},
	fmt: {
		useTabs: true,
		tabWidth: 4,
	},
	lint: { options: { typeAware: true, typeCheck: true } },
});
