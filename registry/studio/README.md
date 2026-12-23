# Studio

Warm and calm. A warm off-black in dark mode and soft paper in light mode, headings in a light weight, and posts as filled panels with the cover image flush on top. The date and category sit above each title. Releases in the changelog are panels too, with the date in a left column on wide screens.

For developer tools that want a warm, calm feel.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/studio](https://notrathemes.com/themes/studio) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add studio
```

That copies this folder to `themes/studio/` and sets `"theme": "./themes/studio"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
