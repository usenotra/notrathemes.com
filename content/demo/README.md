# Demo content

The demo site is Notra's own blog and changelog: four real posts and four real changelog entries from [usenotra.com](https://www.usenotra.com), with the Notra mark and brand color. Every preview site in `previews/<theme>/` shows the same content, so the themes are easy to compare.

`blog/every-block-a-notra-post-can-use.mdx` holds every block a post can use, like callouts, steps, tabs, cards and tables. It is `hidden`, so it has a page but no place in the blog index. The gallery's **Blocks** screenshots show it.

Edit the content here, never in `previews/`, then run:

```sh
bun run previews:sync
```

That copies `blog/`, `changelog/` and `public/` into each preview, adds the theme's folder from `registry/`, and writes its `blog.json` from `blog.base.json` with the theme selected. CI runs `bun run previews:check` and fails if a preview is out of date.
