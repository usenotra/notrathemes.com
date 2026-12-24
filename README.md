# Notra Themes

Minimal, open source themes for [Notra Sites](https://www.usenotra.com/sites) blogs and changelogs, and the gallery at [notrathemes.com](https://notrathemes.com).

| Theme | For |
| --- | --- |
| [Signal](registry/signal) | Near-black and quiet, with ruled columns and a changelog timeline. |
| [Relay](registry/relay) | Open and light, with wide covers and small filled labels. |
| [Gauge](registry/gauge) | Monospace labels, light headings and the newest post beside a tight grid. |
| [Studio](registry/studio) | Warm and calm, with posts as flat panels around a large lead. |
| [Plain](registry/plain) | White text cards with big titles on a pale gray page, no images. |
| [Margin](registry/margin) | A research journal: dates in the margin, serif text, thin guide lines. |
| [Grove](registry/grove) | Cool and airy, with light headings and covers in soft frames. |
| [Essay](registry/essay) | Serif text on warm paper in one centered column. |
| [Starter](registry/starter) | A blank theme with one small example per part. |

## Use a theme

- **In the dashboard:** open a theme on [notrathemes.com](https://notrathemes.com) and choose **Install in Notra**. Notra adds it to your site on a new branch, so you can preview it before you publish.
- **In your site's repository:** run `npx notra themes add <name>`. It copies the theme to `themes/<name>/` and sets `"theme": "./themes/<name>"` in `blog.json`.

A theme sets colors, fonts and CSS. Your `blog.json` keeps your brand color, logo, layouts and navigation, and your own CSS loads after the theme.

## Add your theme

Themes come from the community. Read [CONTRIBUTING.md](CONTRIBUTING.md), then open a pull request with your folder in `registry/`. Once it's merged, it's in the gallery and `npx notra themes add` can install it.

## How it works

```
registry/<name>/     a theme: theme.json, *.css and README.md
registry/registry.json   the gallery's list: title, audience, author
content/demo/        the Notra blog and changelog every preview shows
previews/<name>/     generated: the demo site with the theme selected
apps/gallery/        notrathemes.com (Next.js, Tailwind v4)
packages/core/       the schema and CSS checks, the registry build
schemas/theme.json   the theme.json schema Notra Sites uses
scripts/             check-theme, build-registry, sync-previews, screenshots
```

`bun run registry:build` turns each theme into `notrathemes.com/r/<name>.json`: the files a site gets and where they go. The dashboard install and `npx notra themes add` both read it. `notrathemes.com/r/index.json` lists every theme.

The renderer, the `theme` setting and the theme hooks are part of Notra Sites. See [Build a theme](https://www.usenotra.com/docs/sites/customize/build-a-theme) in the docs.

## Commands

Use Bun 1.4.5.

```sh
bun install
bun run dev                 # the gallery on http://127.0.0.1:3470
bun run check               # lint, format, theme checks, generated files, types
bun run test
bun run format
bun run registry:build      # /r/*.json and the gallery's theme data
bun run preview <name>      # the demo site in one theme, live
bun run previews:sync       # previews/<name>/ from content/demo and registry/
bun run overlaps <name>     # looks for text and controls on top of each other
bun run shots <name>        # screenshots for the gallery
bun run build               # the gallery, prerendered
```

## Deploying

`apps/gallery/vercel.json` holds the Vercel settings.

The live demos at `notrathemes.com/demo/<name>` are a second, static Vercel project, `notra-themes-demos`. After a theme or `content/demo` changes, a maintainer rebuilds them with `bun run demos` and deploys `.demos/`; `scripts/build-demos.ts` has the commands. Deploy the demos before the gallery, so a new theme's **Open** button has somewhere to go. Retake the screenshots from the built demos in between; `scripts/screenshots.ts` has the command.

 The live gallery uses [Notra web analytics](https://docs.usenotra.com/analytics/web-analytics), which sets no cookies and stores nothing in the browser. It only loads when `NEXT_PUBLIC_NOTRA_WEB_KEY` is set, so forks and local builds send nothing.

## License

[MIT](LICENSE). Notra and the Notra logo are trademarks of Notra; the themes are yours to use, change and share.

The gallery's display font, [Satoshi](https://www.fontshare.com/fonts/satoshi), has its own [license](https://www.fontshare.com/licenses/itf-ffl) and isn't part of this repository. The build downloads it from Fontshare.
