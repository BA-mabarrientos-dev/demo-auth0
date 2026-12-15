import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, strictPort: true },
  build: {
    rollupOptions: {
      // silent-renew.html se compila como página aparte (estándar 8.9)
      input: {
        main: resolve(__dirname, "index.html"),
        silentRenew: resolve(__dirname, "silent-renew.html"),
      },
    },
  },
});
