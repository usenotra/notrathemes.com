# Plain

White text cards on a pale gray page. The first three posts are cards with the date and category on one line, a big title, and the summary and author at the bottom. The rest follow in the same columns without the card. No list shows a cover image, so a blog looks finished without any.

The layouts stay yours: `cards` puts every post on a card, `magazine` opens with one wide card and `list` keeps its rows.

For product and engineering teams that publish often and don't make cover images.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/plain](https://notrathemes.com/themes/plain) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add plain
```

That copies this folder to `themes/plain/` and sets `"theme": "./themes/plain"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
