export interface ThemeIssue {
  /** Path relative to the repository root, like registry/starter/theme.css. */
  file: string;
  /** A short rule id, like css/no-important or schema. */
  rule: string;
  message: string;
  line?: number;
  column?: number;
}
