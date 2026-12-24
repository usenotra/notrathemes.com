# Relay

Light, open and calm. The newest post is half cover, half text, the others sit three to a row with small filled labels, and there are almost no lines. Changelog releases have the title on the left and the details on the right. Dark mode is a soft near-black.

For product teams with strong cover images and little to add to them.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/relay](https://notrathemes.com/themes/relay) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add relay
```

That copies this folder to `themes/relay/` and sets `"theme": "./themes/relay"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
