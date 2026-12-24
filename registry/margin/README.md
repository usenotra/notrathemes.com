# Margin

A research journal. Posts are ruled rows with a sans-serif title, a serif summary and a monospace date in the margin. In a post, the date and the table of contents sit in the same margin, and releases keep their dates there too. Thin vertical lines mark the edges of both columns on wide screens.

For research teams and labs that publish long announcements.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/margin](https://notrathemes.com/themes/margin) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add margin
```

That copies this folder to `themes/margin/` and sets `"theme": "./themes/margin"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
