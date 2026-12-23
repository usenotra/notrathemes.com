# Console

Monospace everywhere, square corners and dashed rules, like a well-kept README. Posts are a listing of date, title and tag. Headings in posts get their Markdown marks back, tags and versions sit in brackets, and each release opens with its date on a dashed line. It uses the monospace font your reader's system already has, so it loads no fonts.

For APIs, CLIs and open source projects.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/console](https://notrathemes.com/themes/console) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add console
```

That copies this folder to `themes/console/` and sets `"theme": "./themes/console"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
