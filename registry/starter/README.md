# Starter

A blank Notra Sites theme on shadcn/ui token names, with one small example for each part of a theme. Copy it into your site, paste in your design system's colors and fonts, and point `blog.json` at it.

For teams with their own design system who want full control.

## Add it to a site

```sh
npx notra themes add starter
```

That copies this folder to `themes/starter/` and sets `"theme": "./themes/starter"` in `blog.json`. To make it yours, rename the folder, the `name` in `theme.json` and `starter` in every `data-notra-theme="starter"` selector in `theme.css` together. The folder and the `name` must match, and the selectors only apply to a theme with that name.

## Make it yours

1. **Colors.** Copy your values into `tokens.light` and `tokens.dark` in `theme.json`. The keys are the shadcn/ui names: `background`, `foreground`, `card`, `muted`, `muted-foreground`, `border`, plus `success`, `warning`, `info` and `destructive`. Every key is optional; anything you leave out uses the Notra default. Hex and CSS color functions like `oklch(0.2 0 0)` both work.
2. **Fonts.** `tokens.fonts` takes CSS font stacks for `body`, `heading` and `code`, and `headingWeight` sets the heading weight. Load your own files with `@font-face` in `theme.css` from the site's `public/fonts/`; `theme.css` has an example.
3. **CSS.** `theme.css` has the parts every theme has, in the same order: settings, shell, post lists, posts, blocks and changelog. Change the examples and delete what you don't need. Every `*.css` file in the folder loads before the site's own CSS. Scope rules with `:where(html[data-notra-theme="starter"])` and use the [theme hooks](https://www.usenotra.com/docs/sites/customize/build-a-theme), like `[data-post-title]` and `[data-changelog-meta]`.
4. **Widths.** `--layout-index`, `--layout-post` and `--layout-reading` set the column widths. `theme.css` shows how.

Your brand color, logo, layouts and navigation stay in `blog.json`. A theme never changes them.

## Rules for theme CSS

`bun run themes:check` in usenotra/notrathemes.com checks these, so a Notra update doesn't break the theme:

- No `!important`.
- Colors only through `var(--token)` or your own custom properties.
- IDs only from the [documented hooks](https://www.usenotra.com/docs/sites/customize/design#styling-hooks), like `#navbar`, `#content-area` and `#footer`.
- Element selectors only below a documented hook, like `[data-post-meta] time`, or inside `.mdx-content`.
- No remote URLs. Builds fetch nothing.

## Versioning

`version` is semver. A site keeps the copy it added until someone adds the theme again, so a new version never restyles a live site on its own.
