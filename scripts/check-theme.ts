import { resolve } from "node:path";

import {
  checkThemes,
  formatIssue,
  versionIssues,
} from "@notra-themes/core/utils/check-theme";

import { REPO_PATHS } from "./paths";

// CI checks a pull request's themes with the checks from main: bun scripts/check-theme.ts ../pr
const target = process.argv[2] ? resolve(process.argv[2]) : undefined;
const root = target ? `${target}/` : REPO_PATHS.root;

const { checked, issues } = await checkThemes({
  root,
  registryDir: `${root}registry`,
  schemaPath: REPO_PATHS.schema,
});

if (target && issues.length === 0) {
  issues.push(...(await versionIssues(REPO_PATHS.registry, `${root}registry`)));
}

for (const issue of issues) {
  console.error(formatIssue(issue));
}

if (issues.length > 0) {
  console.error(`\n${issues.length} problem(s) in ${checked.length} theme(s).`);
  process.exit(1);
}

console.log(`${checked.length} theme(s) pass the schema and the CSS contract.`);
