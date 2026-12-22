# Security

Theme CSS ships to every site that installs a theme, so we treat it as code. `bun run themes:check` only lets a theme style: it can't load files, add words, cover the page or hide the footer. A pull request's themes are also checked with the rules from `main`, and the dashboard and the CLI check every theme again before they write a file.

If you find a way around these checks, or any other security issue in this repository or on notrathemes.com, email security@usenotra.com instead of opening an issue. We'll reply within three working days.
