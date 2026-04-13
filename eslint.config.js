import js from "@eslint/js";
import typescript from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";
import jsxA11y from "eslint-plugin-jsx-a11y";
import prettier from "eslint-plugin-prettier";
import prettierConfig from "eslint-config-prettier";
import astro from "eslint-plugin-astro";

export default [
  js.configs.recommended,
  // Configuration for TypeScript and JavaScript files
  {
    files: ["**/*.{js,ts,tsx}"],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
        project: "./tsconfig.json",
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        // Browser globals
        window: "readonly",
        document: "readonly",
        console: "readonly",
        navigator: "readonly",
        fetch: "readonly",
        URL: "readonly",
        Image: "readonly",
        FormData: "readonly",
        requestAnimationFrame: "readonly",
        cancelAnimationFrame: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        getComputedStyle: "readonly",
        // Node globals
        process: "readonly",
        Buffer: "readonly",
        __dirname: "readonly",
        __filename: "readonly",
        module: "readonly",
        require: "readonly",
        exports: "readonly",
        global: "readonly",
      },
    },
    plugins: {
      "@typescript-eslint": typescript,
      "jsx-a11y": jsxA11y,
      prettier: prettier,
    },
    rules: {
      ...typescript.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      ...prettierConfig.rules,
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
      "no-undef": "off", // TypeScript handles this
      "prefer-const": "error",
      "no-var": "error",
      quotes: ["error", "double", { allowTemplateLiterals: true }],
      "jsx-quotes": ["error", "prefer-double"],
      "prettier/prettier": "error",
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  // Configuration for Astro files
  ...astro.configs.recommended,
  {
    files: ["**/*.astro"],
    rules: {
      "prettier/prettier": "off", // Prettier formatting is handled by Astro plugin
      quotes: ["error", "double", { allowTemplateLiterals: true }],
      "jsx-quotes": ["error", "prefer-double"],
    },
  },
  // Ignore patterns
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      ".astro/**",
      "build/**",
      "coverage/**",
      "*.min.js",
      "*.min.css",
    ],
  },
];
