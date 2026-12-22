import {
  type AtRule,
  type Declaration,
  type Node,
  parse,
  type Root,
  type Rule,
} from "postcss";
import selectorParser from "postcss-selector-parser";

import {
  COLOR_FUNCTION,
  COLOR_KEYWORDS_ALLOWED,
  COLOR_PROPERTIES,
  DOCUMENTED_ATTRIBUTE_HOOKS,
  DOCUMENTED_CLASS_HOOKS,
  DOCUMENTED_ID_HOOKS,
  HEX_COLOR,
  NAMED_COLORS,
  PROSE_CLASSES,
  REMOTE_IMPORT,
  REMOTE_URL,
  ROOT_ELEMENTS,
} from "../constants/css-contract";
import type { ThemeIssue } from "../types/check";

type Selector = selectorParser.Selector;

interface SelectorContext {
  /** Inside a documented prose container like .mdx-content. */
  inProse: boolean;
  /** Below a documented hook, so element selectors here are stable. */
  underHook: boolean;
  /** No combinator seen yet, so a tag here is the root element. */
  atStart: boolean;
  /** Inside a pseudo-class like :is() or :not(), below the outer selector so far. */
  nested: boolean;
}

function position(node: Node) {
  return { line: node.source?.start?.line, column: node.source?.start?.column };
}

function isInsideKeyframes(node: Node): boolean {
  let parent = node.parent;
  while (parent) {
    if (
      parent.type === "atrule" &&
      /keyframes$/i.test((parent as AtRule).name)
    ) {
      return true;
    }
    parent = parent.parent;
  }
  return false;
}

function isDocumentedChild(selector: Selector, index: number): boolean {
  const tag = selector.nodes[index];
  const combinator = selector.nodes[index - 1];
  const hook = selector.nodes[index - 2];
  return (
    tag?.type === "tag" &&
    tag.value === "a" &&
    combinator?.type === "combinator" &&
    combinator.value.trim() === ">" &&
    hook?.type === "id" &&
    hook.value === "topbar-cta-button"
  );
}

/** The tag is qualified in its own compound, like ul[data-category-list]. */
function hookFollows(selector: Selector, index: number): boolean {
  for (let next = index + 1; next < selector.nodes.length; next++) {
    const node = selector.nodes[next];
    if (!node || node.type === "combinator") {
      return false;
    }
    if (
      (node.type === "attribute" &&
        DOCUMENTED_ATTRIBUTE_HOOKS.has(node.attribute)) ||
      (node.type === "class" && DOCUMENTED_CLASS_HOOKS.has(node.value)) ||
      (node.type === "id" && DOCUMENTED_ID_HOOKS.has(node.value))
    ) {
      return true;
    }
  }
  return false;
}

/** A documented hook came earlier in the selector, in another compound. */
function hasHookBefore(
  selector: Selector,
  index: number,
  context: SelectorContext
): boolean {
  if (!context.underHook) {
    return false;
  }
  if (context.nested) {
    return true;
  }
  return selector.nodes
    .slice(0, index)
    .some((node) => node.type === "combinator");
}

function selectorProblems(
  selector: Selector,
  parent: SelectorContext
): string[] {
  const problems: string[] = [];
  const context = { ...parent };
  selector.nodes.forEach((node, index) => {
    switch (node.type) {
      case "combinator":
        context.atStart = false;
        break;
      case "nesting":
        // & stands for the parent rule, which was checked on its own.
        context.underHook = true;
        break;
      case "class":
        if (PROSE_CLASSES.has(node.value)) {
          context.inProse = true;
        }
        if (DOCUMENTED_CLASS_HOOKS.has(node.value)) {
          context.underHook = true;
        }
        break;
      case "attribute":
        if (DOCUMENTED_ATTRIBUTE_HOOKS.has(node.attribute)) {
          context.underHook = true;
        }
        break;
      case "id":
        if (DOCUMENTED_ID_HOOKS.has(node.value)) {
          context.underHook = true;
        } else {
          problems.push(
            `#${node.value} is not a documented hook. Use a class or a documented ID like #navbar, #content-area or #footer.`
          );
        }
        break;
      case "tag": {
        const rootElement =
          context.atStart && ROOT_ELEMENTS.has(node.value.toLowerCase());
        if (
          !(
            rootElement ||
            context.inProse ||
            hookFollows(selector, index) ||
            hasHookBefore(selector, index, context) ||
            isDocumentedChild(selector, index)
          )
        ) {
          problems.push(
            `"${node.value}" reaches into the renderer's markup. Put element selectors below a documented hook, like [data-post-meta] time, or inside .mdx-content.`
          );
        }
        break;
      }
      case "universal":
        if (!(context.inProse || context.underHook)) {
          problems.push(
            '"*" styles every element of the renderer. Scope it to .mdx-content or a documented hook.'
          );
        }
        break;
      case "pseudo":
        for (const nested of node.nodes) {
          problems.push(
            ...selectorProblems(nested, {
              ...context,
              nested: context.nested || index > 0,
            })
          );
        }
        break;
      default:
        break;
    }
  });
  return problems;
}

function checkRule(rule: Rule, file: string): ThemeIssue[] {
  if (isInsideKeyframes(rule)) {
    return [];
  }
  const issues: ThemeIssue[] = [];
  const root = selectorParser().astSync(rule.selector);
  for (const selector of root.nodes) {
    for (const message of selectorProblems(selector, {
      inProse: false,
      underHook: false,
      atStart: true,
      nested: false,
    })) {
      issues.push({
        file,
        rule: "css/selector-hook",
        message,
        ...position(rule),
      });
    }
  }
  return issues;
}

/** The value with every var(...) group removed, so fallbacks inside a token don't count. */
function withoutVars(value: string): string {
  let out = "";
  let index = 0;
  while (index < value.length) {
    if (value.startsWith("var(", index)) {
      let depth = 0;
      for (; index < value.length; index++) {
        if (value[index] === "(") {
          depth++;
        } else if (value[index] === ")") {
          depth--;
          if (depth === 0) {
            index++;
            break;
          }
        }
      }
      out += " ";
      continue;
    }
    out += value[index];
    index++;
  }
  return out;
}

function literalColor(value: string): string | undefined {
  const bare = withoutVars(value).replace(/url\([^)]*\)/gi, " ");
  const hex = bare.match(HEX_COLOR);
  if (hex) {
    return hex[0];
  }
  const fn = bare.match(COLOR_FUNCTION);
  if (fn) {
    return fn[0];
  }
  for (const word of bare.toLowerCase().match(/[a-z]+/g) ?? []) {
    if (NAMED_COLORS.has(word) && !COLOR_KEYWORDS_ALLOWED.has(word)) {
      return word;
    }
  }
  return undefined;
}

function checkDeclaration(decl: Declaration, file: string): ThemeIssue[] {
  const issues: ThemeIssue[] = [];
  const at = position(decl);
  if (decl.important) {
    issues.push({
      file,
      rule: "css/no-important",
      message: `${decl.prop} uses !important. Theme CSS loads before the site's own CSS, so specificity is enough.`,
      ...at,
    });
  }
  if (REMOTE_URL.test(decl.value)) {
    issues.push({
      file,
      rule: "css/no-remote-url",
      message: `${decl.prop} loads a remote URL. Put the file in the site's public/ folder and use a path like /fonts/acme.woff2.`,
      ...at,
    });
  }
  const prop = decl.prop.toLowerCase();
  if (
    prop.startsWith("--") ||
    isInsideKeyframes(decl) ||
    !COLOR_PROPERTIES.has(prop)
  ) {
    return issues;
  }
  const literal = literalColor(decl.value);
  if (literal) {
    issues.push({
      file,
      rule: "css/color-token",
      message: `${decl.prop} uses the color literal ${literal}. Use a token like var(--foreground) or var(--accent), or define your own custom property.`,
      ...at,
    });
  }
  return issues;
}

function checkAtRule(atRule: AtRule, file: string): ThemeIssue[] {
  if (
    atRule.name.toLowerCase() === "import" &&
    (REMOTE_URL.test(atRule.params) || REMOTE_IMPORT.test(atRule.params))
  ) {
    return [
      {
        file,
        rule: "css/no-remote-url",
        message:
          "@import loads a remote stylesheet. Builds fetch nothing; vendor the CSS into the theme folder.",
        ...position(atRule),
      },
    ];
  }
  return [];
}

/** Checks theme CSS against the contract a theme keeps so renderer updates don't break it. */
export function checkThemeCss(css: string, file: string): ThemeIssue[] {
  let root: Root;
  try {
    root = parse(css, { from: file });
  } catch (error) {
    return [
      {
        file,
        rule: "css/parse",
        message: error instanceof Error ? error.message : String(error),
      },
    ];
  }
  const issues: ThemeIssue[] = [];
  root.walk((node) => {
    if (node.type === "rule") {
      issues.push(...checkRule(node, file));
    } else if (node.type === "decl") {
      issues.push(...checkDeclaration(node, file));
    } else if (node.type === "atrule") {
      issues.push(...checkAtRule(node, file));
    }
  });
  return issues;
}
