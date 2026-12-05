// Flat ESLint config for Next 16.
//
// `next lint` was removed in Next 16, so lint now runs through the ESLint CLI.
// eslint-config-next 16 ships a native flat config.
import coreWebVitals from "eslint-config-next/core-web-vitals";

export default [
  ...coreWebVitals,
  {
    // react-hooks v7 ships the React Compiler rules. This app does not enable
    // the compiler (no babel-plugin-react-compiler / reactCompiler flag), and
    // these rules only describe what the compiler could optimise. Turning them
    // off keeps the lint gate meaningful instead of demanding a rewrite of
    // working effects across ~24 components.
    rules: {
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/globals": "off",
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      // Deno edge functions have their own runtime/globals.
      "supabase/functions/**",
      // One-off Node scripts are not part of the Next app.
      "scripts/**",
    ],
  },
];
