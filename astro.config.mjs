import docs from "@liphium/docs";
import { defineConfig } from "astro/config";

export default defineConfig({
	i18n: {
		locales: ["en"],
		defaultLocale: "en",
	},
	integrations: [
		docs({
			mounts: [
				{ route: "/magic", content: "src/content/magic/en", layout: "src/components/Wrapper.astro", siteTitle: "Magic Docs" },
				{ route: "/neoroute", content: "src/content/neoroute/en", layout: "src/components/Wrapper.astro", siteTitle: "Neoroute Docs" },
			],
		}),
	],
});
