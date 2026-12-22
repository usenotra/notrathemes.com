export { GITHUB_REPO, INSTALL_URL } from "@notra-themes/core/constants/theme";

export const SITE_URL = "https://notrathemes.com";
export const SITE_NAME = "Notra Themes";
export const SITE_TITLE = "Notra Themes · Free themes for Notra Sites";
export const SITE_DESCRIPTION =
  "Free, open source themes for your Notra Sites blog and changelog. Add one in a click or with one command.";

export const NOTRA_SITES_URL = "https://www.usenotra.com/features/sites";
export const NOTRA_SIGNUP_URL = "https://app.usenotra.com/signup";
export const DOCS_THEMES_URL =
  "https://www.usenotra.com/docs/sites/customize/themes";
export const DOCS_BUILD_URL =
  "https://www.usenotra.com/docs/sites/customize/build-a-theme";
export const DOCS_HOOKS_URL =
  "https://www.usenotra.com/docs/sites/customize/design#styling-hooks";

export const MODE_STORAGE_KEY = "notrathemes-mode";
/** Where Notra Sites keeps the reader's light or dark choice. */
export const DEMO_MODE_STORAGE_KEY = "notra-theme";

export const PRIVACY_URL = "https://www.usenotra.com/privacy";
/** Notra web analytics. Only set for the live site, so forks don't load it. */
export const NOTRA_WEB_KEY = process.env.NEXT_PUBLIC_NOTRA_WEB_KEY;
