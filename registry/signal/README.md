# Signal

Near-black and quiet. Posts sit in columns split by thin vertical rules, and the changelog runs along a timeline with a small dot in your brand color at every date. Light mode has the same rules on a cool off-white.

For product teams that ship often and want a calm, dark site.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/signal](https://notrathemes.com/themes/signal) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add signal
```

That copies this folder to `themes/signal/` and sets `"theme": "./themes/signal"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
