/// <reference types="vitest" />
import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  envPrefix: ["VITE_", "PUBLIC_"],
  server: {
    port: 3000,
    open: false,
  },
  test: {
    environment: "happy-dom",
    globals: true,
  },
});
