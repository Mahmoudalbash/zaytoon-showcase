import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Third-party and generated files: not ours to restyle.
    "src/zaytoon/vendor/**",
    "src/app/menu/landing/landing-app.tsx",
  ]),
  {
    // Known debt in older code. These stay visible as warnings, so new real
    // errors still stop a deploy. Turn a rule back to "error" once it is clean.
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    rules: {
      // Advice for the React Compiler, which this project does not use.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // Leaving a restaurant's menu for the Zaytoon page is a full page load:
    // both have their own theme and styles.
    files: ["src/zaytoon/**/*.{js,jsx,ts,tsx}"],
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
]);

export default eslintConfig;
