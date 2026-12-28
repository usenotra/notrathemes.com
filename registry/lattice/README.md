# Lattice

One frame runs from the navbar to the footer, and everything inside it is a cell in a joined grid. Posts share their lines with their neighbours, covers fill their cells, and rows always close: with an uneven number of posts, the newest ones get wider cells. Posts keep the date on the left, the text in the middle and the contents on the right. The changelog has its dates in the same left column. A thin hatched strip separates the title from what follows.

For developer tools and platforms that like visible structure.

## Add it to a site

In the Notra dashboard, open [notrathemes.com/themes/lattice](https://notrathemes.com/themes/lattice) and choose **Install in Notra**. Notra adds the theme on a new branch, so you can preview it before you publish.

In your site's repository:

```sh
npx notra themes add lattice
```

That copies this folder to `themes/lattice/` and sets `"theme": "./themes/lattice"` in `blog.json`.

## What stays yours

The theme sets colors, fonts and CSS. Your `blog.json` keeps everything else: your brand color, logo, layouts and navigation. Your own CSS loads after the theme, so it wins.
