import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Untracked design handoff material (specs, reference components), not app code.
    "prompts/**",
    // Vendored third-party source, kept exactly as published (see its header).
    "src/components/vendor/**",
  ]),
]);

export default eslintConfig;
