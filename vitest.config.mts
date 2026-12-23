import { fileURLToPath } from "node:url";

// Note: this config intentionally avoids importing `defineConfig` from
// "vitest/config". Vitest bundles this file into node_modules/.vite-temp/ and
// loads it as ESM from there, where a bare "vitest/config" specifier cannot be
// resolved and startup fails with ERR_MODULE_NOT_FOUND. A plain object export is
// equivalent and resolves reliably.

/** @type {import("vitest/config").UserConfig} */
const config = {
  resolve: {
    alias: {
      // Mirrors the "@/*" path alias declared in tsconfig.json.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**"],
  },
};

export default config;
