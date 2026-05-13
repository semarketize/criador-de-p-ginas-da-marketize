import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

const PUBLIC_SUPABASE_URL = process.env.VITE_SUPABASE_URL ?? "https://flsmuaimzweevjdxdapp.supabase.co";
const PUBLIC_SUPABASE_PUBLISHABLE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsc211YWltendlZXZqZHhkYXBwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyNjYxNTYsImV4cCI6MjA4ODg0MjE1Nn0.FwT5LTMal2w3Cnxr_tKy_StkM8u6mB1xZFSaHLj6_v4";
const PUBLIC_SUPABASE_PROJECT_ID = process.env.VITE_SUPABASE_PROJECT_ID ?? "flsmuaimzweevjdxdapp";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(PUBLIC_SUPABASE_URL),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(PUBLIC_SUPABASE_PUBLISHABLE_KEY),
    "import.meta.env.VITE_SUPABASE_PROJECT_ID": JSON.stringify(PUBLIC_SUPABASE_PROJECT_ID),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },
}));
