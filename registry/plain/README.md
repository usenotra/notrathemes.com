# Plain

Text first. One narrow column, posts as a dated list, hairline rules and no boxes. Cover images and excerpts stay out of the index, so a blog with ten posts or two hundred reads the same.

For founders and small teams who want the words to do the work.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/plain](https://notrathemes.com/themes/plain) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add plain
```

That copies this folder to `themes/plain/` and sets `"theme": "./themes/plain"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
