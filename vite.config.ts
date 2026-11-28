import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const extraHosts = (env.VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);

  return {
    // Relative asset URLs so the build works both at "/" locally and under
    // the "/Ask-Precision-Demo/" path GitHub Pages serves project sites from.
    base: "./",
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: 3000,
      strictPort: true,
      allowedHosts: extraHosts.length > 0 ? extraHosts : undefined,
    },
  };
});
