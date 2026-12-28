# Pebble

Soft and roomy. Posts and blocks sit on large rounded panels without borders, white on light grey or dark grey on near-black. Covers are inset, with corners that follow the panel around them. Headings are bold and use the system's rounded font in Safari, and Inter elsewhere. The navbar is a pill. In the changelog, every release is a panel with its image wider than its text.

For consumer apps that want a soft, friendly blog.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/pebble](https://notrathemes.com/themes/pebble) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add pebble
```

That copies this folder to `themes/pebble/` and sets `"theme": "./themes/pebble"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
