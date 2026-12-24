# Essay

A calm reading theme. Serif text on warm paper in one centered column, with the date to the right of every title and a small sans-serif for dates and navigation. Notes sit on slightly darker paper and quotes get a thin rule. It uses the serif your reader's system already has (Iowan Old Style, Charter, Sitka or Georgia), so it loads no fonts.

For essays, newsletters and long reads.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/essay](https://notrathemes.com/themes/essay) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add essay
```

That copies this folder to `themes/essay/` and sets `"theme": "./themes/essay"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
