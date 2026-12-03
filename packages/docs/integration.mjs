import { globSync, readFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import svelte from "@astrojs/svelte";
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import { createIndex } from "pagefind";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeRaw from "rehype-raw";
import codeTabs from "./code-tabs.mjs";

const moduleId = "virtual:liphium-docs";
const resolvedId = "\0" + moduleId;
const withoutTrailingSlash = (path) => path.replace(/\/+$/, "");

function readJson(path) {
	try {
		return JSON.parse(readFileSync(path, "utf8"));
	} catch (error) {
		throw new Error(`Cannot read docs configuration at ${path}`, { cause: error });
	}
}

function loadMount(mount) {
	const sections = readJson(join(mount.content, "sidebar.json"));
	const files = globSync("**/*.{md,mdx}", { cwd: mount.content }).sort();
	const pages = new Map();

	for (const file of files) {
		const slug = file.replace(/\\/g, "/").replace(/\.(md|mdx)$/, "").replace(/(^|\/)index$/, "");
		if (pages.has(slug)) throw new Error(`Duplicate docs slug "${slug}" in ${mount.content}`);
		pages.set(slug, join(mount.content, file));
	}
	if (!pages.size) throw new Error(`No Markdown files in ${mount.content}`);

	if (!pages.has("")) {
		const firstLink = sections.flatMap((section) => section.links).find(({ link }) =>
			pages.has(link.replace(/^\/|\/$/g, "")),
		);
		const firstSlug = firstLink?.link.replace(/^\/|\/$/g, "") ?? pages.keys().next().value;
		return { sections, pages, firstSlug };
	}

	return { sections, pages };
}

async function buildSearch(directory, mount) {
	const { errors, index } = await createIndex();
	if (!index || errors.length) throw new Error(errors.join("\n"));

	try {
		const pattern = mount.route ? `${mount.route.slice(1)}/**/*.html` : "**/*.html";
		const indexed = await index.addDirectory({ path: directory, glob: pattern });
		if (indexed.errors.length) throw new Error(indexed.errors.join("\n"));
		if (!indexed.page_count) throw new Error(`Pagefind found no docs HTML for ${mount.linkPrefix || "/"}`);
		const result = await index.writeFiles({ outputPath: join(directory, mount.searchDir) });
		if (result.errors.length) throw new Error(result.errors.join("\n"));
	} finally {
		await index.deleteIndex();
	}
}

export default function docs(options = {}) {
	let mounts;
	return {
		name: "@liphium/docs",
		hooks: {
			"astro:config:setup": ({ config, injectRoute, updateConfig }) => {
				const root = fileURLToPath(config.root);
				const base = withoutTrailingSlash(config.base);
				const entries = options.mounts ?? [{}];
				const installsSvelte = !config.integrations.some(({ name }) => name === "@astrojs/svelte");
				const needsNav = entries.some((entry) => !entry.layout);
				const navFile = resolve(root, "nav.json");
				mounts = entries.map(({ route = "", content = "docs", layout, siteTitle }) => {
					route = withoutTrailingSlash(route);
					const searchDir = "pagefind" + route;
					const pattern = route + "/[...slug]";
					injectRoute({ pattern, entrypoint: new URL("./components/Route.astro", import.meta.url), prerender: true });

					return {
						base, route, pattern, siteTitle, searchDir,
						content: resolve(root, content),
						layout: layout ? resolve(root, layout) : fileURLToPath(new URL("./components/Shell.astro", import.meta.url)),
						linkPrefix: base + route,
						searchPath: `${base}/${searchDir}/`,
					};
				});

				updateConfig({
					integrations: [
						...(installsSvelte ? [svelte()] : []),
						...(!config.integrations.some(({ name }) => name === "@astrojs/mdx") ? [mdx()] : []),
					],
					markdown: {
						processor: unified({
							remarkPlugins: [codeTabs],
							rehypePlugins: [rehypeRaw, [rehypePrettyCode, { theme: "github-dark", keepBackground: false }]],
						}),
					},
					vite: {
						resolve: {
							// Astro resolves these renderer entries from the host app. pnpm
							// keeps the integration private to this package by default.
							alias: installsSvelte ? Object.fromEntries(
								["@astrojs/svelte/client.js", "@astrojs/svelte/server.js"]
									.map((id) => [id, fileURLToPath(import.meta.resolve(id))]),
							) : {},
						},
						plugins: [
							tailwindcss(),
							{
								name: moduleId,
								resolveId: (id) => id === moduleId ? resolvedId : undefined,
								configureServer(server) {
									// The virtual module tracks existing file imports. New or removed
									// articles also change the set of prerendered routes.
									let restart;
									const onFileListChange = (path) => {
										if (!/\.mdx?$/.test(path) || !mounts.some(({ content }) => path.startsWith(content + sep))) return;
										clearTimeout(restart);
										restart = setTimeout(() => {
											server.restart().catch((error) => server.config.logger.error(String(error)));
										}, 100);
									};
									server.watcher.on("add", onFileListChange).on("unlink", onFileListChange);
									server.watcher.add(mounts.map(({ content }) => content));
								},
								load(id) {
									if (id !== resolvedId) return;
									const nav = needsNav ? readJson(navFile) : null;
									if (needsNav) this.addWatchFile(navFile);
									const imports = [];
									const configs = mounts.map((mount, index) => {
										const { sections, pages, firstSlug } = loadMount(mount);
										this.addWatchFile(join(mount.content, "sidebar.json"));
										imports.push(`import Layout${index} from ${JSON.stringify(mount.layout)};`);
										const loaders = [...pages].map(([slug, path]) =>
											`[${JSON.stringify(slug)}]: () => import(${JSON.stringify(path)})`,
										);
										return `[${JSON.stringify(mount.pattern)}]: {
											...${JSON.stringify({ ...mount, sections, nav, firstSlug })},
											layout: Layout${index},
											pages: { ${loaders.join(",")} }
										}`;
									});
									return `${imports.join("\n")}
										const mounts = { ${configs.join(",")} };
										export const mountFor = (pattern) => mounts[pattern];`;
								},
							},
						],
					},
				});
			},
			"astro:build:done": async ({ dir, logger }) => {
				for (const mount of mounts) {
					await buildSearch(fileURLToPath(dir), mount);
					logger.info(`Indexed ${mount.linkPrefix || "/"} with Pagefind`);
				}
			},
		},
	};
}
