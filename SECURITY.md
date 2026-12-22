# Security

Theme CSS ships to every site that installs a theme, so we treat it as code. `bun run themes:check` blocks remote URLs and `!important`, and the dashboard and the CLI check every registry payload before they write a file.

If you find a way around these checks, or any other security issue in this repository or on notrathemes.com, email security@usenotra.com instead of opening an issue. We'll reply within three working days.
