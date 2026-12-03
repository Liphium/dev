# Liphium Developer Documentation

> [!WARNING]
> The Liphium Developer Documentation is currently work in progress. Expect bugs on the website as well as incomplete or lacking documentation.

This repository contains the code for [liphium.dev](https://liphium.dev), our developer documentation.

There you can find documentation about all of our development tools and how to integrate with some of our platforms.

## Reuse the docs in another project

Install [`@liphium/docs`](packages/docs) from a local checkout or a packed tarball, alongside Astro 7 and Svelte 5. Use pnpm to install the dependencies. The standalone app needs an `astro.config.mjs`, `nav.json`, and the docs content.

```js
import docs from "@liphium/docs";
import { defineConfig } from "astro/config";

export default defineConfig({
  base: "/docs",
  integrations: [docs()],
});
```

Use `nav.json` in the app root to set the title, logo URL, and navbar links. The title links to the docs home by default. Set `href` on the root object to link the title and logo somewhere else.

```json
{
  "title": "My project",
  "logo": "/docs/logo.svg",
  "links": [{ "name": "Back to app", "link": "/" }]
}
```

A logo served by the docs app goes in `public/`. Navbar URLs are used as written. Put articles in `docs/` and use `docs/sidebar.json` to group links. Sidebar paths start at the docs mount, so `/guides/start` links to `/docs/guides/start` in the example above.

```json
[
  {
    "name": "Getting started",
    "links": [
      { "name": "Overview", "link": "/" },
      { "name": "Start here", "link": "/guides/start" }
    ]
  }
]
```

Use `docs/index.md` for the landing page. Each Markdown or MDX file can set its `title` and `description` in frontmatter. If the folder has no index, the mount redirects to the first sidebar entry with a matching article.

Run `vp run dev` to edit the docs. Run `vp run build` and then `vp run preview` to test Pagefind against the generated HTML. Deploy `dist/` to a static host. With the example base, route both `/docs` and `/docs/*` to the docs service in Traefik and preserve the request path. The docs service should serve the contents of `dist/` at that prefix, including its Pagefind and Astro assets.

`liphium.dev` uses the same integration with two mounts and a custom Astro layout. See [its configuration](astro.config.mjs) for an example.
