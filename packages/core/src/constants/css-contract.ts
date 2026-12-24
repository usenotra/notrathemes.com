/**
 * IDs the Sites renderer keeps stable for custom CSS, from
 * usenotra.com/docs/sites/customize/design#styling-hooks.
 */
export const DOCUMENTED_ID_HOOKS = new Set([
  "banner",
  "navbar",
  "topbar-cta-button",
  "topbar-primary-button",
  "mobile-nav",
  "mobile-nav-content",
  "body-content",
  "content-area",
  "content",
  "header",
  "page-title",
  "table-of-contents",
  "related-posts",
  "pagination",
  "footer",
  "notra-attribution",
]);

/** Element selectors a theme may use at the top of a selector, to scope by mode. */
export const ROOT_ELEMENTS = new Set(["html", "body"]);

/** The theme scope's attribute. It marks the whole page, so it isn't a hook to put elements under. */
export const SCOPE_ATTRIBUTE = "data-notra-theme";

/** Attributes that sit on <html>, so a selector that ends in one styles the whole page. */
export const ROOT_ATTRIBUTES = new Set([
  SCOPE_ATTRIBUTE,
  "data-notra-area",
  "data-notra-page",
]);

/** Classes whose children are Markdown output, so element selectors inside them are stable. */
export const PROSE_CLASSES = new Set(["mdx-content"]);

/**
 * Documented classes, from the styling hooks in the docs and the classes
 * Notra keeps for themes. Element selectors are fine below one of them.
 */
export const DOCUMENTED_CLASS_HOOKS = new Set([
  "mdx-content",
  "eyebrow",
  "callout",
  "card",
  "card-group",
  "columns",
  "tabs",
  "tab",
  "steps",
  "step",
  "accordion",
  "accordion-group",
  "code-block",
  "code-block-copy-button",
  "code-group",
  "table-scroll",
  "page-actions",
  "page-actions-copy-button",
  "page-actions-menu-button",
  "page-actions-menu",
  "frame",
  "update",
  "blog-index",
  "blog-cards",
  "post-card-box",
  "post-card-title",
  "post-card-excerpt",
  "post-card-meta",
  "post-card-tile",
  "post-compact",
  "author-card",
  "author-card-label",
  "author-card-name",
  "author-card-title",
  "author-profile",
  "author-title",
  "author-bio",
  "author-post-count",
  "author-social",
  "author-stacked",
]);

/**
 * Attributes Notra keeps for themes (usenotra.com/docs/sites/customize/build-a-theme).
 * Element selectors are fine below one of them, like [data-post-meta] time.
 */
export const DOCUMENTED_ATTRIBUTE_HOOKS = new Set([
  "data-notra-theme",
  "data-notra-area",
  "data-notra-page",
  "data-blog-layout",
  "data-changelog-layout",
  "data-changelog-meta",
  "data-changelog-version",
  "data-changelog-title",
  "data-changelog-summary",
  "data-area-hero",
  "data-page-description",
  "data-post-card",
  "data-post-variant",
  "data-post-media",
  "data-post-meta",
  "data-post-title",
  "data-post-excerpt",
  "data-post-byline",
  "data-post-featured",
  "data-category-list",
  "data-category-featured",
  "data-site-areas",
  "data-slot",
]);

/** Properties whose values must come from a var(--token), not a color literal. */
export const COLOR_PROPERTIES = new Set([
  "color",
  "background",
  "background-color",
  "background-image",
  "border",
  "border-color",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "border-block",
  "border-block-color",
  "border-inline",
  "border-inline-color",
  "outline",
  "outline-color",
  "box-shadow",
  "text-shadow",
  "text-decoration",
  "text-decoration-color",
  "caret-color",
  "accent-color",
  "fill",
  "stroke",
  "column-rule",
  "column-rule-color",
  "scrollbar-color",
  "text-emphasis-color",
  "-webkit-text-fill-color",
  "-webkit-text-stroke-color",
]);

/** Properties that can take the page or the footer out of sight, so they can't be set there. */
export const HIDING_PROPERTIES = new Set([
  "clip",
  "clip-path",
  "filter",
  "mask",
  "mask-image",
  "-webkit-mask",
  "-webkit-mask-image",
  "rotate",
  "scale",
  "transform",
  "translate",
  "zoom",
  "-webkit-text-fill-color",
]);

/** Properties that hide the page or the footer when they are 0. */
export const SIZE_PROPERTIES = new Set([
  "block-size",
  "font-size",
  "height",
  "inline-size",
  "max-block-size",
  "max-height",
  "max-inline-size",
  "max-width",
  "width",
]);

/** Keywords that are not colors from a palette. */
export const COLOR_KEYWORDS_ALLOWED = new Set([
  "transparent",
  "currentcolor",
  "inherit",
  "initial",
  "unset",
  "revert",
  "none",
]);

/** CSS named colors, lowercase. */
export const NAMED_COLORS = new Set([
  "aliceblue",
  "antiquewhite",
  "aqua",
  "aquamarine",
  "azure",
  "beige",
  "bisque",
  "black",
  "blanchedalmond",
  "blue",
  "blueviolet",
  "brown",
  "burlywood",
  "cadetblue",
  "chartreuse",
  "chocolate",
  "coral",
  "cornflowerblue",
  "cornsilk",
  "crimson",
  "cyan",
  "darkblue",
  "darkcyan",
  "darkgoldenrod",
  "darkgray",
  "darkgreen",
  "darkgrey",
  "darkkhaki",
  "darkmagenta",
  "darkolivegreen",
  "darkorange",
  "darkorchid",
  "darkred",
  "darksalmon",
  "darkseagreen",
  "darkslateblue",
  "darkslategray",
  "darkslategrey",
  "darkturquoise",
  "darkviolet",
  "deeppink",
  "deepskyblue",
  "dimgray",
  "dimgrey",
  "dodgerblue",
  "firebrick",
  "floralwhite",
  "forestgreen",
  "fuchsia",
  "gainsboro",
  "ghostwhite",
  "gold",
  "goldenrod",
  "gray",
  "green",
  "greenyellow",
  "grey",
  "honeydew",
  "hotpink",
  "indianred",
  "indigo",
  "ivory",
  "khaki",
  "lavender",
  "lavenderblush",
  "lawngreen",
  "lemonchiffon",
  "lightblue",
  "lightcoral",
  "lightcyan",
  "lightgoldenrodyellow",
  "lightgray",
  "lightgreen",
  "lightgrey",
  "lightpink",
  "lightsalmon",
  "lightseagreen",
  "lightskyblue",
  "lightslategray",
  "lightslategrey",
  "lightsteelblue",
  "lightyellow",
  "lime",
  "limegreen",
  "linen",
  "magenta",
  "maroon",
  "mediumaquamarine",
  "mediumblue",
  "mediumorchid",
  "mediumpurple",
  "mediumseagreen",
  "mediumslateblue",
  "mediumspringgreen",
  "mediumturquoise",
  "mediumvioletred",
  "midnightblue",
  "mintcream",
  "mistyrose",
  "moccasin",
  "navajowhite",
  "navy",
  "oldlace",
  "olive",
  "olivedrab",
  "orange",
  "orangered",
  "orchid",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "palevioletred",
  "papayawhip",
  "peachpuff",
  "peru",
  "pink",
  "plum",
  "powderblue",
  "purple",
  "rebeccapurple",
  "red",
  "rosybrown",
  "royalblue",
  "saddlebrown",
  "salmon",
  "sandybrown",
  "seagreen",
  "seashell",
  "sienna",
  "silver",
  "skyblue",
  "slateblue",
  "slategray",
  "slategrey",
  "snow",
  "springgreen",
  "steelblue",
  "tan",
  "teal",
  "thistle",
  "tomato",
  "turquoise",
  "violet",
  "wheat",
  "white",
  "whitesmoke",
  "yellow",
  "yellowgreen",
]);

export const COLOR_FUNCTION =
  /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
export const HEX_COLOR = /#[0-9a-f]{3,8}\b/i;
/** At-rules that only style. Everything else, like @import or Tailwind's @plugin, can load files or run code at build time. */
export const ALLOWED_AT_RULES = new Set([
  "container",
  "counter-style",
  "font-feature-values",
  "keyframes",
  "-webkit-keyframes",
  "layer",
  "media",
  "property",
  "starting-style",
  "supports",
]);

/** Functions that load a file. A theme ships no files besides its CSS. */
export const FILE_FUNCTION =
  /(?:^|[^\w-])(?:url|src|image|(?:-webkit-)?image-set|(?:-webkit-)?cross-fade|element|paint|expression)\(/i;

/** Attributes a selector may read: hooks, state and language, never link targets or form values. */
export const ALLOWED_ATTRIBUTE = /^(?:data-.+|aria-.+|role|open|lang|dir)$/;

/** Properties that put text on the page. */
export const TEXT_PROPERTIES = new Set([
  "content",
  "hyphenate-character",
  "-webkit-hyphenate-character",
  "text-overflow",
  "list-style",
  "list-style-type",
  "quotes",
]);
/** The parts of a @counter-style that are printed, where bare words count too. */
export const COUNTER_TEXT_DESCRIPTORS = new Set([
  "additive-symbols",
  "negative",
  "prefix",
  "suffix",
  "symbols",
]);
export const CSS_STRING = /"[^"]*"|'[^']*'/g;
/** Comments and the strings that end on their own line. */
export const CSS_COMMENT_OR_STRING =
  /\/\*[\s\S]*?\*\/|"[^"\n\r\f]*"|'[^'\n\r\f]*'/g;
export const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** The page itself and the row with "Report abuse", which have to stay visible. */
export const ALWAYS_VISIBLE_IDS = new Set([
  "body-content",
  "content",
  "content-area",
  "footer",
  "notra-attribution",
]);
