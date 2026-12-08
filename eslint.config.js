/* MMM-EarthquakeAlerts_forJapan — ESLint flat config
 *
 * The module file and the preview harness run inside MagicMirror²'s browser
 * environment (global `Module` / `Log`), while node_helper.js and the preview
 * tools run under Node.js. Keep the two sets of globals separate.
 */

const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  {
    ignores: ["node_modules/**", "package-lock.json"],
  },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "commonjs",
    },
    rules: {
      // `catch (e) { /* ignore */ }` is a deliberate pattern here.
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrors: "none" }],
    },
  },
  {
    // Runs in the MagicMirror² browser environment
    files: ["MMM-EarthquakeAlerts_forJapan.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        Module: "readonly",
        Log: "readonly",
      },
    },
  },
  {
    // Preview pages are loaded by a plain browser
    files: ["preview/harness.js", "preview/harness-shim-only.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        Log: "readonly",
        PreviewFixtures: "readonly",
      },
    },
  },
  {
    files: ["preview/fixtures.js"],
    languageOptions: {
      sourceType: "script",
      globals: { ...globals.browser, Log: "readonly" },
    },
  },
  {
    // Node.js side
    files: ["node_helper.js", "preview/server.js", "preview/verify.js", "eslint.config.js"],
    languageOptions: {
      globals: { ...globals.node, NodeHelper: "readonly", Log: "readonly" },
    },
  },
];
