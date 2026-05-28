import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
       allowedHosts: ["wynell-unrancoured-unversatilely.ngrok-free.dev"],
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@/components/prescription": path.resolve(__dirname, "./src/modules/consultation/components/prescription"),
      "@/components/ui": path.resolve(__dirname, "./src/shared/components/ui"),
      "@/components": path.resolve(__dirname, "./src/shared/components"),
      "@/lib": path.resolve(__dirname, "./src/shared/lib"),
      "@/types": path.resolve(__dirname, "./src/shared/types/index.ts"),
      "@/hooks": path.resolve(__dirname, "./src/shared/hooks"),
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
