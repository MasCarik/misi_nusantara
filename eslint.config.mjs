import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Konvensi `_`-prefix sudah dipakai di proyek ini untuk menandai argumen
      // yang sengaja tidak dipakai — mis. `_previousState` pada server action
      // yang harus tetap memiliki tanda tangan `useActionState`.
      //
      // Bawaan aturan ini adalah `args: "after-used"`, yang hanya mengabaikan
      // argumen tak terpakai bila ada argumen TERPAKAI sesudahnya. Akibatnya
      // argumen `_` yang berdiri sendiri tetap dilaporkan, sehingga konvensinya
      // tidak benar-benar berfungsi. `args: "all"` membuat penanda `_` bekerja
      // di mana pun ia diletakkan.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          args: "all",
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
