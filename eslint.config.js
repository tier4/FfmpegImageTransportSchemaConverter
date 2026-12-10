// @ts-check

const foxglove = require("@foxglove/eslint-plugin");
const globals = require("globals");
const tseslint = require("typescript-eslint");

module.exports = tseslint.config({
  files: ["src/**/*.ts"],
  extends: [foxglove.configs.base, foxglove.configs.typescript],
  languageOptions: {
    globals: {
      ...globals.es2020,
      ...globals.browser,
      ...globals.jest,
    },
    parserOptions: {
      project: ["tsconfig.json", "tsconfig.test.json"],
      tsconfigRootDir: __dirname,
    },
  },
});
