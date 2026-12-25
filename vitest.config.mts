import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // "server-only" throws outside Next.js. In tests it is safe to skip.
      "server-only": path.resolve(import.meta.dirname, "tests/stubs/empty.ts"),
      "next/root-params": path.resolve(import.meta.dirname, "tests/stubs/root-params.ts"),
    },
  },
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
