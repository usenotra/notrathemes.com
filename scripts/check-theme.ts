import { checkThemes, formatIssue } from "@notra-themes/core/utils/check-theme";

import { REPO_PATHS } from "./paths";

const { checked, issues } = await checkThemes({
  root: REPO_PATHS.root,
  registryDir: REPO_PATHS.registry,
  schemaPath: REPO_PATHS.schema,
});

for (const issue of issues) {
  console.error(formatIssue(issue));
}

if (issues.length > 0) {
  console.error(`\n${issues.length} problem(s) in ${checked.length} theme(s).`);
  process.exit(1);
}

console.log(`${checked.length} theme(s) pass the schema and the CSS contract.`);
