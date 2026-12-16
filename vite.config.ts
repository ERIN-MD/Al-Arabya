import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { ar } from "./src/content/ar";

const headFromContent: Plugin = {
  name: "diwan-head",
  transformIndexHtml(html: string) {
    return html
      .replaceAll("__SITE_TITLE__", ar.site.title)
      .replaceAll("__SITE_DESCRIPTION__", ar.site.description);
  },
};

export default defineConfig({
  plugins: [react(), headFromContent],
  build: { target: "es2020", cssCodeSplit: false },
});
