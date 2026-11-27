import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/login": "http://localhost:5000",
      "/signup": "http://localhost:5000",
      "/register": "http://localhost:5000",
      "/users": "http://localhost:5000",
      "/user": "http://localhost:5000",
      "/create": "http://localhost:5000",
    },
  },
});
