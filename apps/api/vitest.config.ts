import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@agentguard/policy-engine": fileURLToPath(new URL("../../packages/policy-engine/src/index.ts", import.meta.url)),
      "@agentguard/shared": fileURLToPath(new URL("../../packages/shared/src/index.ts", import.meta.url))
    }
  }
});
