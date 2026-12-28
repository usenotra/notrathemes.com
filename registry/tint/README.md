# Tint

Built from your brand color. The page title, cards and blocks are flat areas in four tones of it, from pale to deep, with big bold headlines. The newest post and the newest release get the strongest block. Your logo and long text stay on the plain page.

Every tone sets its own lightness, so text stays readable with any brand color. If white would be hard to read on yours, the theme darkens it a little.

For teams with a strong brand color that want it to carry the whole blog.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/tint](https://notrathemes.com/themes/tint) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add tint
```

That copies this folder to `themes/tint/` and sets `"theme": "./themes/tint"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
