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
  ALLOWED_AT_RULES,
  ALLOWED_ATTRIBUTE,
  ALWAYS_VISIBLE_IDS,
  COLOR_FUNCTION,
  COLOR_KEYWORDS_ALLOWED,
  COLOR_PROPERTIES,
  COUNTER_TEXT_DESCRIPTORS,
  CSS_COMMENT_OR_STRING,
  CSS_STRING,
  DOCUMENTED_ATTRIBUTE_HOOKS,
  DOCUMENTED_CLASS_HOOKS,
  DOCUMENTED_ID_HOOKS,
  FILE_FUNCTION,
  HEX_COLOR,
  HIDING_PROPERTIES,
  LETTER_OR_DIGIT,
  NAMED_COLORS,
  PROSE_CLASSES,
  ROOT_ATTRIBUTES,
  ROOT_ELEMENTS,
  SCOPE_ATTRIBUTE,
  SIZE_PROPERTIES,
  TEXT_PROPERTIES,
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
  /** A rule around this one names a hook, so & does too. */
  parentUnderHook: boolean;
  /** The selector has a &, so hooks inside :is() and :where() count around it. */
  inNestedRule: boolean;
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

function isInsideCounterStyle(node: Node): boolean {
  return (
    node.parent?.type === "atrule" &&
    (node.parent as AtRule).name.toLowerCase() === "counter-style"
  );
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

/** A documented class, ID or attribute. */
function isHook(node: selectorParser.Node): boolean {
  return (
    (node.type === "class" && DOCUMENTED_CLASS_HOOKS.has(node.value)) ||
    (node.type === "id" && DOCUMENTED_ID_HOOKS.has(node.value)) ||
    (node.type === "attribute" &&
      node.attribute !== SCOPE_ATTRIBUTE &&
      DOCUMENTED_ATTRIBUTE_HOOKS.has(node.attribute))
  );
}

/** An :is() or :where() where every choice names a hook. */
function isHookGroup(node: selectorParser.Node): boolean {
  return (
    node.type === "pseudo" &&
    (node.value === ":is" || node.value === ":where") &&
    node.nodes.every((choice) => choice.nodes.some(isHook))
  );
}

/** The simple selectors between the combinators around one of them. */
function compoundAt(selector: Selector, index: number) {
  const before = selector.nodes.findLastIndex(
    (node, at) => at < index && node.type === "combinator"
  );
  const after = selector.nodes.findIndex(
    (node, at) => at > index && node.type === "combinator"
  );
  return selector.nodes.slice(before + 1, after === -1 ? undefined : after);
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
        context.underHook ||= context.parentUnderHook;
        context.inNestedRule = true;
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
        if (!ALLOWED_ATTRIBUTE.test(node.attribute)) {
          problems.push(
            `[${node.attribute}] reads the page's content. Use a hook like [data-post-card], a role or an aria attribute.`
          );
        }
        if (
          node.attribute !== SCOPE_ATTRIBUTE &&
          DOCUMENTED_ATTRIBUTE_HOOKS.has(node.attribute)
        ) {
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
      case "pseudo": {
        // In :is(p, .card)[data-post-meta] the attribute also qualifies the p.
        const qualified =
          context.inNestedRule &&
          compoundAt(selector, index).some(
            (other) => isHook(other) || isHookGroup(other)
          );
        for (const nested of node.nodes) {
          problems.push(
            ...selectorProblems(nested, {
              ...context,
              underHook: context.underHook || qualified,
              nested: context.nested || qualified || index > 0,
            })
          );
        }
        if (context.inNestedRule && isHookGroup(node)) {
          context.underHook = true;
        }
        break;
      }
      default:
        break;
    }
  });
  return problems;
}

/** Whether a selector only applies to sites that use this theme. */
function isScoped(selector: Selector, theme: string): boolean {
  let scoped = false;
  selector.walkAttributes((node) => {
    if (
      node.attribute !== SCOPE_ATTRIBUTE ||
      node.operator !== "=" ||
      node.value !== theme
    ) {
      return;
    }
    // :not(...) and :has(...) name the theme without needing it.
    let parent = node.parent as selectorParser.Node | undefined;
    while (parent) {
      if (
        parent.type === "pseudo" &&
        !(parent.value === ":where" || parent.value === ":is")
      ) {
        return;
      }
      parent = parent.parent as selectorParser.Node | undefined;
    }
    scoped = true;
  });
  return scoped;
}

/** The rules a node sits in, the nearest first. At-rules in between don't change what's styled. */
function rulesAround(node: Node): Rule[] {
  const rules: Rule[] = [];
  let parent = node.parent;
  while (parent) {
    if (parent.type === "rule") {
      rules.push(parent as Rule);
    }
    parent = parent.parent;
  }
  return rules;
}

/** Whether every selector of a rule names a documented hook. */
function namesHook(rule: Rule): boolean {
  return selectorParser()
    .astSync(rule.selector)
    .nodes.every((selector) => {
      let found = false;
      selector.walk((node) => {
        found ||= isHook(node);
      });
      return found;
    });
}

/** The compound a selector styles: what comes after its last combinator. */
function subjectOf(selector: Selector) {
  const last = selector.nodes.findLastIndex(
    (node) => node.type === "combinator"
  );
  return selector.nodes.slice(last + 1);
}

/** Whether a selector styles the whole page or a part that has to stay visible. */
function isVisiblePart(selector: Selector, outer: Rule[]): boolean {
  const subject = subjectOf(selector);
  return subject.some(
    (node) =>
      (node.type === "tag" && ROOT_ELEMENTS.has(node.value.toLowerCase())) ||
      (node.type === "id" && ALWAYS_VISIBLE_IDS.has(node.value)) ||
      (node.type === "attribute" && ROOT_ATTRIBUTES.has(node.attribute)) ||
      (node.type === "pseudo" &&
        (node.value === ":root" ||
          ((node.value === ":where" || node.value === ":is") &&
            node.nodes.some((inner) => isVisiblePart(inner, outer))))) ||
      // & alone, or narrowed like &.dark, is still the parent's element.
      (node.type === "nesting" &&
        (subject.length === 1 || stylesVisiblePart(outer)))
  );
}

/** The same for a rule and the rules around it: everything in the footer counts too. */
function stylesVisiblePart([rule, ...outer]: Rule[]): boolean {
  if (!rule) {
    return false;
  }
  return selectorParser()
    .astSync(rule.selector)
    .nodes.some((selector) => {
      if (
        subjectOf(selector).some(
          (node) => node.type === "pseudo" && node.value.startsWith("::")
        )
      ) {
        return false;
      }
      const inFooter = [selector, ...outer.map((parent) => parent.selector)]
        .map(String)
        .some((text) => /#(?:footer|notra-attribution)/.test(text));
      return inFooter || isVisiblePart(selector, outer);
    });
}

function checkRule(rule: Rule, file: string, theme?: string): ThemeIssue[] {
  if (isInsideKeyframes(rule)) {
    return [];
  }
  const issues: ThemeIssue[] = [];
  const root = selectorParser().astSync(rule.selector);
  const outer = rulesAround(rule);
  if (
    theme &&
    outer.length === 0 &&
    !root.nodes.every((selector) => isScoped(selector, theme))
  ) {
    issues.push({
      file,
      rule: "css/scope",
      message: `Start the selector with :where(html[data-notra-theme="${theme}"]), so it only styles sites that use this theme.`,
      ...position(rule),
    });
  }
  for (const selector of root.nodes) {
    for (const message of selectorProblems(selector, {
      inProse: false,
      underHook: false,
      atStart: true,
      nested: false,
      parentUnderHook: outer.some(namesHook),
      inNestedRule: false,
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
  if (FILE_FUNCTION.test(decl.value)) {
    issues.push({
      file,
      rule: "css/no-files",
      message: `${decl.prop} loads a file. A theme is only CSS: use a gradient or a system font instead.`,
      ...at,
    });
  }
  const prop = decl.prop.toLowerCase();
  const value = decl.value.toLowerCase();
  const inCounterStyle =
    COUNTER_TEXT_DESCRIPTORS.has(prop) && isInsideCounterStyle(decl);
  if (TEXT_PROPERTIES.has(prop) || inCounterStyle) {
    const strings = decl.value.match(CSS_STRING) ?? [];
    if (
      strings.some((text) => LETTER_OR_DIGIT.test(text)) ||
      (inCounterStyle && /\p{L}/u.test(value)) ||
      /(?:attr|var|env)\(/.test(value)
    ) {
      issues.push({
        file,
        rule: "css/no-text",
        message: `${decl.prop} adds words to the page. Use punctuation or counter(); the words belong to the site.`,
        ...at,
      });
    }
  }
  if (prop === "position" && /fixed|var\(/.test(value)) {
    issues.push({
      file,
      rule: "css/no-overlay",
      message:
        "position: fixed can cover the site. Use static, relative, absolute or sticky.",
      ...at,
    });
  }
  // var() and calc() are refused too: their value can't be read here.
  const hides =
    (prop === "display" && (value === "none" || value.includes("var("))) ||
    (prop === "visibility" && value !== "visible") ||
    (prop === "content-visibility" &&
      (value === "hidden" || value.includes("var("))) ||
    (prop === "opacity" &&
      (value.includes("(") ||
        Number.parseFloat(value) / (value.endsWith("%") ? 100 : 1) < 0.5)) ||
    HIDING_PROPERTIES.has(prop) ||
    (SIZE_PROPERTIES.has(prop) && /^0(?:[a-z%]+)?$/.test(value)) ||
    (prop === "color" && value === "transparent");
  if (hides && stylesVisiblePart(rulesAround(decl))) {
    issues.push({
      file,
      rule: "css/keep-visible",
      message: `${decl.prop}: ${decl.value} hides the page or the footer, which holds "Report abuse". Style it instead.`,
      ...at,
    });
  }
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
    ALLOWED_AT_RULES.has(atRule.name.toLowerCase()) &&
    !FILE_FUNCTION.test(atRule.params)
  ) {
    return [];
  }
  return [
    {
      file,
      rule: "css/at-rule",
      message: `Themes can't use @${atRule.name}, which can load files or change the build. Put all the CSS in the theme's own files.`,
      ...position(atRule),
    },
  ];
}

/**
 * Checks theme CSS against the contract. It keeps a theme working when the
 * renderer changes, and keeps a stranger's theme from loading files, adding
 * text or hiding parts of the sites that install it. With `theme`, every rule
 * also has to be scoped to that theme.
 */
export function checkThemeCss(
  css: string,
  file: string,
  theme?: string
): ThemeIssue[] {
  // Escapes spell a word like url( in ways the rules below wouldn't see.
  if (css.includes("\\")) {
    return [
      {
        file,
        rule: "css/no-escapes",
        message: "Themes can't use backslashes. Type the character itself.",
        line: css.slice(0, css.indexOf("\\")).split("\n").length,
      },
    ];
  }
  if (/["']/.test(css.replace(CSS_COMMENT_OR_STRING, ""))) {
    return [
      {
        file,
        rule: "css/parse",
        message:
          "A quote isn't closed on its own line. Browsers would read what follows as CSS that this check can't see.",
      },
    ];
  }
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
  root.walkRules((rule) => {
    try {
      selectorParser().astSync(rule.selector);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      issues.push({
        file,
        rule: "css/parse",
        message: `"${rule.selector}" isn't a valid selector. ${reason}`,
        ...position(rule),
      });
    }
  });
  if (issues.length > 0) {
    return issues;
  }
  root.walk((node) => {
    if (node.type === "rule") {
      issues.push(...checkRule(node, file, theme));
    } else if (node.type === "decl") {
      issues.push(...checkDeclaration(node, file));
    } else if (node.type === "atrule") {
      issues.push(...checkAtRule(node, file));
    }
  });
  return issues;
}
