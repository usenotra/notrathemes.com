# Security

Theme CSS ships to every site that installs a theme, so we treat it as code. `bun run themes:check` refuses CSS that loads files, adds words or hides the footer. Reading CSS can't catch every way to cover or fade a page, so CI also opens each theme in a browser and measures whether its text can be read. A pull request's themes are checked a second time with the rules from `main`, a maintainer reads the CSS before merging, and the dashboard and the CLI refuse themes that load anything from elsewhere.

If you find a way around these checks, or any other security issue in this repository or on notrathemes.com, email security@usenotra.com instead of opening an issue. We'll reply within three working days.
