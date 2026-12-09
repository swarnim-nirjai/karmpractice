import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Assets from the site root, so a page at any address (/karm, /stories/) finds them.
// The server must answer every page address with index.html, as karmpractice.com does.
export default defineConfig({
  base: "/",
  plugins: [react()],
});
