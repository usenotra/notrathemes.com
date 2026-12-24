import {
  GITHUB_HANDLE,
  HIDDEN_CHARACTER,
  MAX_THEMES,
  PLACEHOLDER,
  THEME_KINDS,
  THEME_NAME,
} from "../constants/theme";

const LISTING_KEYS = new Set(["name", "title", "audience", "kinds", "author"]);

function textProblem(value: unknown, max: number): string | undefined {
  if (typeof value !== "string" || value.trim() !== value || value === "") {
    return "must be text without spaces around it";
  }
  if (value.length > max) {
    return `must be ${max} characters or less`;
  }
  if (PLACEHOLDER.test(value)) {
    return 'still has the text from "bun run new"';
  }
  return HIDDEN_CHARACTER.test(value) ? "has hidden characters" : undefined;
}

function kindsProblem(value: unknown): string | undefined {
  const known: readonly unknown[] = THEME_KINDS;
  return Array.isArray(value) &&
    value.length > 0 &&
    value.every((kind) => known.includes(kind))
    ? undefined
    : `must list ${THEME_KINDS.join(" or ")}`;
}

/** What's wrong with one theme's entry in registry.json. */
export function listingProblems(item: unknown): string[] {
  if (typeof item !== "object" || item === null) {
    return ["Every item must be an object."];
  }
  const entry = item as Record<string, unknown>;
  const label = typeof entry.name === "string" ? entry.name : "an item";
  const name =
    typeof entry.name === "string" && THEME_NAME.test(entry.name)
      ? undefined
      : "must be lowercase letters, digits and dashes";
  const author =
    typeof entry.author === "string" && GITHUB_HANDLE.test(entry.author)
      ? undefined
      : "must be a GitHub handle, without the @";
  const problems = {
    name,
    title: textProblem(entry.title, 40),
    audience: textProblem(entry.audience, 160),
    kinds: kindsProblem(entry.kinds),
    author,
  };
  return [
    ...Object.entries(problems).flatMap(([key, problem]) =>
      problem ? [`${label}: ${key} ${problem}.`] : []
    ),
    ...Object.keys(entry)
      // Only the starter has a label on its card.
      .filter(
        (key) =>
          !(LISTING_KEYS.has(key) || (key === "tag" && label === "starter"))
      )
      .map((key) => `${label}: ${key} isn't a field of a listing.`),
  ];
}

export function catalogProblems(items: unknown[]): string[] {
  const problems = items.flatMap(listingProblems);
  if (items.length > MAX_THEMES) {
    problems.push(
      `The dashboard reads ${MAX_THEMES} themes. Raise its limit in usenotra/notra before adding more.`
    );
  }
  return problems;
}
