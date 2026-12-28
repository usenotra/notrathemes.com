# Gauge

Industrial and exact. Dates, labels and summaries are monospace, headings are light, and on wide screens the newest post has its own column beside a tight grid. In the changelog, dates, section labels and text line up in three columns. Dark mode is a neutral near-black.

For infrastructure and tooling teams that like things exact.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/gauge](https://notrathemes.com/themes/gauge) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add gauge
```

That copies this folder to `themes/gauge/` and sets `"theme": "./themes/gauge"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
