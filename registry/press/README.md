# Press

A front page. The title is large and sits on two rules, the lead story takes the middle, and the other stories run beside and below it in columns with thin lines between them. Headlines are bold serifs, and pictures come after the text.

In the changelog, the headline and summary stand on the left, with the picture and notes on the right. Posts open with a headline over the full width.

For teams that publish often and want the newest stories on one screen.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/press](https://notrathemes.com/themes/press) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add press
```

That copies this folder to `themes/press/` and sets `"theme": "./themes/press"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
