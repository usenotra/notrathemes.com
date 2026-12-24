import type { ReactNode } from "react";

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

const CONTRIBUTING_URL = `${GITHUB_REPO}/blob/main/CONTRIBUTING.md`;

const TOKENS = [
  ["background", "The page"],
  ["foreground", "Text"],
  ["card", "Cards and panels"],
  ["muted", "Quiet fills, like tags"],
  ["muted-foreground", "Quieter text, like dates"],
  ["border", "Borders and lines"],
  ["success, warning, info, destructive", "Callouts and badges"],
] as const;

const HOOKS = [
  ["#navbar", "The navigation bar"],
  ["#footer", "The footer"],
  ["[data-post-card]", "A post in a list"],
  ["[data-post-title]", "Its title"],
  ["[data-post-meta]", "Its date and tags"],
  ["[data-post-media]", "Its cover image"],
  [".mdx-content", "The text of a post"],
  ["[data-changelog-title]", "The title of a release"],
] as const;

const TOKENS_EXAMPLE = `"tokens": {
  "light": {
    "background": "#ffffff",
    "foreground": "#0a0a0a"
  },
  "dark": {
    "background": "#0a0a0a",
    "foreground": "#fafafa"
  },
  "fonts": {
    "body": "Inter, sans-serif"
  }
}`;

const CSS_EXAMPLE = `:where(html[data-notra-theme="acme"]) {
  & #navbar {
    border-bottom: 1px solid var(--border);
  }

  & [data-post-title] {
    letter-spacing: -0.02em;
  }
}`;

export const metadata = pageMeta({
  title: `Make a theme for Notra Sites · ${SITE_NAME}`,
  description:
    "Make a Notra Sites theme on your own design system: a theme.json with shadcn/ui token names and a stylesheet. Then share it in the gallery.",
  path: "/build",
});

function StartBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-3xl bg-(--card) p-5 shadow-[0_0_0_1px_var(--card-line)]">
      <h3 className="m-0">{title}</h3>
      {children}
    </section>
  );
}

function Command({ label, command }: { label: ReactNode; command: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <p className="m-0 text-[15px] leading-6">{label}</p>
      <CopyCommand command={command} />
    </div>
  );
}

function Example({ file, code }: { file: string; code: string }) {
  return (
    <figure>
      <figcaption>{file}</figcaption>
      <pre className="code-block" tabIndex={0}>
        {code}
      </pre>
    </figure>
  );
}

function DocTable({
  head,
  rows,
}: {
  head: readonly [string, string];
  rows: readonly (readonly [string, string])[];
}) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            {head.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, what]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td>{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BuildPage() {
  return (
    <main id="main">
      <PageHero
        compact
        subtitle="A theme is a folder with your colors, fonts and some CSS."
        title={
          <>
            Make a <span className="text-violet-title">theme</span>
          </>
        }
      >
        <ButtonLink href={CONTRIBUTING_URL} size="lg">
          Contributing guide
        </ButtonLink>
        <ButtonLink href={DOCS_BUILD_URL} size="lg" variant="light">
          Theme docs
        </ButtonLink>
      </PageHero>

      <article className="prose-doc page max-w-[48rem] pt-8">
        <h2>1. Start from the starter</h2>
        <p>
          It's a{" "}
          <a href={`${GITHUB_REPO}/tree/main/registry/starter`}>blank theme</a>{" "}
          with a small example for every part. Where will you use yours?
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <StartBox title="On your own site">
            <Command
              command="npx notra themes add starter"
              label="Run this in your site's repository:"
            />
            <Command command="npx notra dev" label="See your changes live:" />
            <p className="m-0 text-[15px] leading-6">
              To rename it, change the folder, its path in blog.json, the name
              in theme.json and every data-notra-theme in theme.css.
            </p>
          </StartBox>
          <StartBox title="In this gallery">
            <Command
              command="bun install"
              label={
                <>
                  <a href={GITHUB_REPO}>Fork the repository</a>, clone it and run:
                </>
              }
            />
            <Command
              command="bun run new acme your-github"
              label="Pick a name and add your GitHub handle:"
            />
            <Command
              command="bun run preview acme"
              label="See your changes live:"
            />
          </StartBox>
        </div>

        <h2>2. Add your colors and fonts</h2>
        <p>
          They go in theme.json, with one set of colors for light mode and one
          for dark. Most names match shadcn/ui, and you can leave any of them out.
        </p>
        <Example code={TOKENS_EXAMPLE} file="theme.json" />
        <DocTable head={["Color", "Where you see it"]} rows={TOKENS} />
        <p>
          The brand color, logo and layout always come from the site, not from
          the theme.
        </p>

        <h2>3. Style the rest with CSS</h2>
        <p>
          Start every rule with your theme's name, so a site's own CSS still
          wins. Every color is a variable.
        </p>
        <Example code={CSS_EXAMPLE} file="theme.css" />
        <DocTable head={["Selector", "What it styles"]} rows={HOOKS} />
        <p>
          The docs list <a href={DOCS_HOOKS_URL}>every selector</a>.
        </p>

        <h3>Rules for the gallery</h3>
        <ul>
          <li>Use the selectors from the docs, not Notra's own class names.</li>
          <li>Use variables for colors.</li>
          <li>Don't use !important.</li>
          <li>Don't load fonts, images or other files.</li>
          <li>Don't add words, or cover or hide the page or its footer.</li>
        </ul>
        <p>
          The <a href={`${CONTRIBUTING_URL}#the-css-contract`}>full rules</a>{" "}
          are in the contributing guide.
        </p>

        <h2 id="share">4. Share it</h2>
        <p>
          Describe your theme in theme.json, README.md and registry.json. Then
          run these in your fork:
        </p>
        <div className="mb-5 grid gap-4 md:grid-cols-2">
          <Command
            command="bunx playwright install chromium"
            label="Get the browser for the screenshots, once:"
          />
          <Command
            command="bun run finish acme"
            label="Take the screenshots and run the checks:"
          />
        </div>
        <p>
          Commit everything and open a pull request. Once it's merged, your
          theme is in the gallery. Sites that install it keep their copy, so
          later versions never change a live site on their own.
        </p>
        <p>
          Made it on your own site first? Set up the gallery as in step 1 with
          the same name, then copy your theme.json and theme.css over.
        </p>
      </article>
    </main>
  );
}