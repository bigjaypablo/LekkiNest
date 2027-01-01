import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api/listings": {
        target: "https://public-api.wordpress.com",
        changeOrigin: true,
        rewrite: () => "/wp/v2/sites/lekkinest.wordpress.com/pages?_embed&per_page=100",
      },
    },
  },
});
