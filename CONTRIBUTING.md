# Contributing

Thanks for making a theme. This guide covers adding one to the gallery. For fixes to the gallery or the checks, open an issue first if the change is big; small fixes can go straight to a pull request.

## Set up

You need [Bun](https://bun.sh) 1.4.5 and [Node.js](https://nodejs.org) 22.12 or newer: the preview runs the Notra CLI with `npx`.

```sh
# Fork the repository on GitHub first, then clone your fork.
git clone https://github.com/<you>/notrathemes.com
cd notrathemes.com
git switch -c acme-theme
bun install
bunx playwright install chromium   # for screenshots and checks
```

## Add a theme

1. **Start it.** Pick a name in lowercase letters, digits and dashes, and run this with your GitHub handle:

   ```sh
   bun run new acme your-github-handle
   ```

   To build on a theme that already comes close, add `--from signal`.

   It copies the starter theme to `registry/acme/`, puts the name everywhere it has to match and lists the theme in `registry/registry.json`.
2. **Design it.** Set colors and fonts in `theme.json` and write the rest in `theme.css`. Try it on the demo site, which updates on every save:

   ```sh
   bun run preview acme
   ```

   Check the blog, a post, the changelog and `/blog/every-block-a-notra-post-can-use`, which holds every block, in light and dark mode, on a phone width and a wide screen. Try the other blog layouts too (`"blog": { "layout": "list" }`, `cards`, `magazine`): sites keep their own layout, so a theme has to look right on all of them. To try one, add it to `previews/acme/blog.json` while the preview runs. That file is generated, so don't commit the change; `bun run finish` resets it.
3. **Describe it.** Write a sentence or two in `theme.json` (`description`) and `README.md`, and who it's for in `registry/registry.json` (`audience`, one sentence, "For ...").
4. **Finish it.** This formats your files, looks for text that overlaps or can't be read, takes the screenshots and runs the checks CI runs:

   ```sh
   bun run finish acme
   ```
5. **Open a pull request** with everything it made, including `previews/acme/` and `apps/gallery/public/shots/acme/`, and a screenshot or two in the description:

   ```sh
   git add -A
   git commit -m "feat(acme): add the acme theme"
   git push -u origin acme-theme
   ```

   A bot asks you to sign our contributor agreement the first time.

## What makes a good theme

- **Minimal.** It changes how the site looks, not what it says. Keep it quiet enough that a team's brand color and logo still fit.
- **Complete.** Blog index, posts, changelog and blocks (callouts, code, steps, tabs, cards, tables, accordions), light and dark, narrow and wide.
- **Light.** No fonts or images from other origins. System font stacks work well, and the renderer already ships Inter. A theme can't ship font files yet.
- **Readable.** Body text and muted text pass WCAG AA contrast in both modes.
- **Distinct.** If it's close to a theme that exists, improve that one instead.

## How a theme is built

Every `theme.css` has the same parts in the same order, so you can find your way around any of them. Leave out the ones you don't need:

1. **Settings.** Widths, radius, gaps and colors as `--<name>-*` properties at the top. Changing a theme should start here
2. **Shell.** Navigation, page title and footer
3. **Post lists.** The blog index, author and tag pages, in every layout
4. **Posts.** Title, details, contents and text
5. **Blocks.** Callouts, code, steps, tabs, cards, tables and quotes
6. **Changelog**

Start each part with a comment, like `/* Post lists */`.

**Find a design worth learning from.** Look at blogs you admire and work out why they work: the column width, how dates sit, one detail that makes them theirs. Take the idea, not the assets: no names, logos, text or images from other companies, also not in the README.

## The CSS contract

Your CSS runs on the sites of everyone who installs the theme. `bun run themes:check` enforces these, so a theme keeps working when Notra changes and can't do more than style:

- Every rule starts with `:where(html[data-notra-theme="<name>"])`, so it only styles sites that use the theme and their own CSS wins.
- No `!important`. Theme CSS loads before the site's CSS, so specificity is enough.
- Colors only through `var(--token)` or your own custom properties.
- IDs only from the documented hooks, like `#navbar` and `#footer`.
- Element selectors only below a documented hook, like `[data-post-meta] time`, or inside `.mdx-content`.
- No files: no `url()`, `@import` or `@font-face`, not even local ones or data URLs.
- No words: `content` takes punctuation and `counter()`.
- No covering or hiding: no `position: fixed`, and the page and the footer stay visible.
- No selectors on link targets or form values, like `[href]` or `[value]`, and no backslashes.
- At most 64 KB.

The hooks are listed in [Build a theme](https://www.usenotra.com/docs/sites/customize/build-a-theme) and [Styling hooks](https://www.usenotra.com/docs/sites/customize/design#styling-hooks). [notrathemes.com/build](https://notrathemes.com/build) has the ones you need first. If you need a hook that doesn't exist, [open an issue](https://github.com/usenotra/notrathemes.com/issues) rather than styling an internal class.

## Updating a theme

Bump `version` in `theme.json` (semver) with every change and run `bun run finish <name>`. Sites keep the copy they installed until someone installs the theme again, so a new version never restyles a live site on its own.

## Reviews

A maintainer reads the CSS and checks the design. CI runs `bun run check`, the tests and the gallery build, opens every theme in a browser to see that its text can be read, and checks your theme a second time with the rules from `main`. On your first pull request, a maintainer has to start CI. We may ask for changes to keep the gallery consistent. By contributing you agree that your theme is released under the [MIT license](LICENSE).

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).
