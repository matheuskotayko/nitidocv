import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// Only the rules that protect the code standard in AGENTS.md. Prettier handles the style.
/** Stops files from importing a part of the site they should not know about. */
const forbidImports = (files, folders, reason) => ({
  files: [`apps/web/src/${files}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: folders.flatMap((folder) => [
              `@/${folder}`,
              `@/${folder}/**`,
            ]),
            message: reason,
          },
        ],
      },
    ],
  },
});

export default tseslint.config(
  { ignores: ["**/dist/**"] },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser: tseslint.parser },
    plugins: { "@typescript-eslint": tseslint.plugin },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "max-lines": ["error", 500],
    },
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  forbidImports(
    "features/editor",
    ["app", "features/home"],
    "A feature does not know another one. Share through ui/, lib/ or the core.",
  ),
  forbidImports(
    "features/home",
    ["app", "features/editor"],
    "A feature does not know another one. Share through ui/, lib/ or the core.",
  ),
  forbidImports(
    "{ui,lib}",
    ["app", "features"],
    "ui/ and lib/ do not know what a resume is.",
  ),
);
