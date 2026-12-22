# Contributing

Thanks for making a theme. This guide covers adding one to the gallery. For fixes to the gallery or the checks, open an issue first if the change is big; small fixes can go straight to a pull request.

## Set up

You need [Bun](https://bun.sh) 1.4.5.

```sh
git clone https://github.com/<you>/notra-themes
cd notra-themes
bun install
bunx playwright install chromium   # for screenshots
```

## Add a theme

1. **Start from the starter.** Copy `registry/starter/` to `registry/<name>/`. The name is lowercase letters, digits and dashes, up to 40 characters, and must not be `index` or `notra`. Set the same `name` in `theme.json`.
2. **Design it.** Set colors and fonts in `theme.json` and write the rest in `theme.css`. Try it on the demo site:

   ```sh
   bun run previews:sync
   npx notra@latest dev --source previews/<name>
   ```

   Check the blog, a post, the changelog and `/blog/every-block-a-notra-post-can-use`, which holds every block, in light and dark mode, on a phone width and a wide screen. Try the other blog layouts too (`"blog": { "layout": "list" }`, `cards`, `magazine`): sites keep their own layout, so a theme has to look right on all of them.
3. **Write its README.md.** Two or three sentences on what it looks like and who it's for. The starter and the other themes show the format.
4. **List it** in `registry/registry.json`: `name`, `title`, `audience` (one sentence, "For ..."), `kinds` and `author` (your GitHub handle).
5. **Build and check:**

   ```sh
   bun run registry:build
   bun run previews:sync
   bun run shots <name>
   bun run check
   bun run test
   ```

   Commit everything, including `previews/<name>/`, `apps/gallery/src/data/themes.gen.ts` and `apps/gallery/public/shots/<name>/`.
6. **Open a pull request** with a screenshot or two in the description.

## What makes a good theme

- **Minimal.** It changes how the site looks, not what it says. Keep it quiet enough that a team's brand color and logo still fit.
- **Complete.** Blog index, posts, changelog and blocks (callouts, code, steps, tabs, cards, tables, accordions), light and dark, narrow and wide.
- **Light.** No fonts or images from other origins. System font stacks work well, and the renderer already ships Inter. A theme can't ship font files yet.
- **Readable.** Body text and muted text pass WCAG AA contrast in both modes.
- **Distinct.** If it's close to a theme that exists, improve that one instead.

## The CSS contract

`bun run themes:check` enforces these so a Notra update doesn't break your theme:

- No `!important`. Theme CSS loads before the site's CSS, so specificity is enough.
- Scope rules with `:where(html[data-notra-theme="<name>"])`, so a site can override them with plain CSS.
- Colors only through `var(--token)` or your own custom properties.
- IDs only from the documented hooks, like `#navbar` and `#footer`.
- Element selectors only below a documented hook, like `[data-post-meta] time`, or inside `.mdx-content`.
- No remote URLs.

The hooks are listed in [Build a theme](https://www.usenotra.com/docs/sites/customize/build-a-theme) and on [notrathemes.com/build](https://notrathemes.com/build). If you need a hook that doesn't exist, [open an issue](https://github.com/usenotra/notra-themes/issues) rather than styling an internal class.

## Updating a theme

Bump `version` in `theme.json` (semver) with every change and rerun the commands in step 5. Sites keep the copy they installed until someone installs the theme again, so a new version never restyles a live site on its own.

## Reviews

A maintainer checks the design and the screenshots, and CI runs `bun run check`, the tests and the gallery build. We may ask for changes to keep the gallery consistent. By contributing you agree that your theme is released under the [MIT license](LICENSE).

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).
