import { THEME_TOKEN_KEYS } from "@notra-themes/core/constants/theme";

import { ButtonLink } from "@/components/button";
import { CopyCommand } from "@/components/copy-command";
import { PageHero } from "@/components/page-hero";
import {
  DOCS_BUILD_URL,
  DOCS_HOOKS_URL,
  GITHUB_REPO,
  SITE_NAME,
} from "@/constants/site";
import { pageMeta } from "@/utils/seo";
import { findTheme } from "@/utils/themes";

const SHADCN_NAMES: Record<string, string> = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  muted: "--muted, --secondary",
  "muted-foreground": "--muted-foreground",
  border: "--border, --input",
  success: "none",
  warning: "none",
  info: "none",
  destructive: "--destructive",
};

const HOOKS = [
  ["[data-post-card]", "Every post card. data-post-variant says which kind."],
  ["[data-post-title], [data-post-excerpt]", "A card's title and summary"],
  ["[data-post-meta], [data-post-byline]", "A card's date row and author row"],
  ["[data-post-media]", "A card's cover image"],
  ["[data-category-list]", "The list of post cards"],
  [
    "[data-changelog-meta], [data-changelog-title]",
    "A release's date row and title",
  ],
  ["[data-area-hero], #page-title", "The title block of the index pages"],
  [
    "[data-notra-area], [data-notra-page]",
    "On <html>: blog or changelog, and the kind of page",
  ],
  [
    "#navbar, #footer, .mdx-content",
    "The navbar, the footer and the text of a post",
  ],
] as const;

export const metadata = pageMeta({
    title: `Make a theme for Notra Sites · ${SITE_NAME}`,
    description:
      "Make a Notra Sites theme on your own design system: a theme.json with shadcn/ui token names and a stylesheet. Then share it in the gallery.",
    path: "/build",
});

function FileBlock({ path, content }: { path: string; content: string }) {
  return (
    <figure className="m-0 mb-4 grid gap-1.5">
      <figcaption className="text-muted-foreground font-mono text-[12.5px]">
        {path}
      </figcaption>
      <pre className="code-block max-h-[520px]">{content}</pre>
    </figure>
  );
}

export default function BuildPage() {
  const starter = findTheme("starter");
  const manifest = starter?.files?.find((file) => file.path === "theme.json");
  const css = starter?.files?.find((file) => file.path === "theme.css");
  return (
    <main id="main">
      <PageHero
        compact
        subtitle={
          <>
            A theme is a folder with a theme.json and some CSS. The tokens use
            the shadcn/ui names, so your design system maps one to one.
          </>
        }
        title={
          <>
            Make a <span className="text-violet-title">theme</span>
          </>
        }
      >
        <ButtonLink href={`${GITHUB_REPO}/blob/main/CONTRIBUTING.md`} size="lg">
          Contributing guide
        </ButtonLink>
        <ButtonLink href={DOCS_BUILD_URL} size="lg" variant="light">
          Theme docs
        </ButtonLink>
      </PageHero>

      <article className="prose-doc page max-w-[45rem] pt-8">
        <h2>1. Start from the starter</h2>
        <p>
          Making a theme for this gallery? Start with{" "}
          <a href="#share">step 4</a>, which sets up the files for you. For
          your own site, run this in its repository:
        </p>
        <CopyCommand command="npx notra themes add starter" />
        <p className="mt-4">
          That copies a blank theme to <code>themes/starter/</code> and sets{" "}
          <code>"theme": "./themes/starter"</code> in <code>blog.json</code>.
          To give it your own name, change it in four places: the folder, the path
          in <code>blog.json</code>, the <code>name</code> in{" "}
          <code>theme.json</code> and every <code>data-notra-theme</code>{" "}
          selector in <code>theme.css</code>. Run <code>npx notra dev</code> to see your
          changes as you make them.
        </p>

        <h2>2. Add your tokens</h2>
        <p>
          <code>tokens.light</code> and <code>tokens.dark</code> take a color
          per mode, as hex or a CSS color function like{" "}
          <code>oklch(0.2 0 0)</code>. Every key is optional.{" "}
          <code>tokens.fonts</code> takes CSS font stacks for <code>body</code>,{" "}
          <code>heading</code> and <code>code</code>, and{" "}
          <code>tokens.headingWeight</code> a weight from 100 to 900.
        </p>
        <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th>theme.json</th>
                <th>CSS variable</th>
                <th>shadcn/ui</th>
              </tr>
            </thead>
            <tbody>
              {THEME_TOKEN_KEYS.map((key) => (
                <tr key={key}>
                  <td>
                    <code>{key}</code>
                  </td>
                  <td>
                    <code>--{key}</code>
                  </td>
                  <td>{SHADCN_NAMES[key]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The brand color isn't a token. It comes from <code>colors</code> in
          the site's <code>blog.json</code>, and <code>--accent</code> holds it
          in CSS. A theme never changes <code>blog.json</code>, so a site keeps
          its logo, layouts and navigation.
        </p>

        <h2>3. Style the rest with CSS</h2>
        <p>
          Every <code>*.css</code> file in the folder loads before the site's
          own CSS. Scope your rules with{" "}
          <code>:where(html[data-notra-theme="your-theme"])</code> so a site can
          still override them, and style these hooks rather than Notra's
          internal class names:
        </p>
        <div className="table-shell">
          <table>
            <tbody>
              {HOOKS.map(([hook, what]) => (
                <tr key={hook}>
                  <td>
                    <code>{hook}</code>
                  </td>
                  <td>{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The full list is in the <a href={DOCS_BUILD_URL}>theme docs</a> and
          the <a href={DOCS_HOOKS_URL}>styling hooks</a>. Column widths are the
          variables <code>--layout-index</code>, <code>--layout-post</code> and{" "}
          <code>--layout-reading</code>.
        </p>
        <p>
          To keep a theme working when Notra updates, theme CSS follows a short
          contract. <code>bun run check</code> in this repository checks it:
        </p>
        <ul>
          <li>
            No <code>!important</code>.
          </li>
          <li>
            Colors only through <code>var(--token)</code> or your own custom
            properties.
          </li>
          <li>
            IDs only from the documented hooks, like <code>#navbar</code>.
          </li>
          <li>
            Element selectors only below a hook, like{" "}
            <code>[data-post-meta] time</code>, or inside{" "}
            <code>.mdx-content</code>.
          </li>
          <li>
            No files, words or overlays: no <code>url()</code>,{" "}
            <code>@import</code> or <code>position: fixed</code>, and only
            punctuation in <code>content</code>.
          </li>
          <li>The page and the footer stay visible.</li>
        </ul>

        <h2 id="share">4. Share it</h2>
        <p>
          Fork <a href={GITHUB_REPO}>usenotra/notrathemes.com</a> and run{" "}
          <code>bun run new your-theme your-github-handle</code>. Design it with{" "}
          <code>bun run preview your-theme</code> open, then run{" "}
          <code>bun run finish your-theme</code>, which takes the screenshots
          and runs the checks. Open a pull request and it shows up here once it's merged. The{" "}
          <a href={`${GITHUB_REPO}/blob/main/CONTRIBUTING.md`}>
            contributing guide
          </a>{" "}
          has the details.
        </p>

        <h2>The starter's files</h2>
        {manifest ? (
          <FileBlock content={manifest.content} path={manifest.target} />
        ) : null}
        {css ? <FileBlock content={css.content} path={css.target} /> : null}

        <h2>Versions</h2>
        <p>
          <code>version</code> in <code>theme.json</code> is semver. A site
          keeps the copy it added until someone adds the theme again, so a new
          version never restyles a live site on its own.
        </p>
      </article>
    </main>
  );
}
