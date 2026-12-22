import Ajv2020 from "ajv/dist/2020";

import type { ThemeIssue } from "../types/check";

export function compileThemeSchema(schema: object) {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  return ajv.compile(schema);
}

/** Validates a parsed theme.json against schemas/theme.json. */
export function checkManifest(
  manifest: unknown,
  validate: ReturnType<typeof compileThemeSchema>,
  file: string
): ThemeIssue[] {
  if (validate(manifest)) {
    return [];
  }
  const errors = (validate.errors ?? []).filter(
    (error) => error.keyword !== "propertyNames"
  );
  return errors.map((error) => {
    const at = error.instancePath || "/";
    const key =
      error.keyword === "additionalProperties"
        ? error.params.additionalProperty
        : error.propertyName;
    const extra = key === undefined ? "" : ` (${String(key)})`;
    return {
      file,
      rule: "schema",
      message: `${at} ${error.message ?? "is invalid"}${extra}`,
    };
  });
}
