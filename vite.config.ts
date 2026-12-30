import { defineConfig, type ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import marketHandler from "./api/market";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::", // Permitir cualquier conexión
    port: 8080, // Puerto personalizado
  },
  plugins: [
    react(), // Plugin para React
    mode === 'development' && componentTagger(), // Solo para desarrollo
    {
      // Sirve `/api/market` en local igual que la función serverless de Vercel.
      name: 'local-market-api',
      configureServer(server: ViteDevServer) {
        server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => {
          if (!req.url?.startsWith('/api/market')) return next();
          Promise.resolve(marketHandler(req as never, res as never)).catch(next);
        });
      },
    },
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"), // Alias para 'src'
    },
    extensions: [".js", ".ts", ".jsx", ".tsx", ".json"], // Extensiones explícitas
  },
  logLevel: "info", // Habilitar logs detallados
  optimizeDeps: {
    include: [
      "@reown/appkit/react",
      "@reown/appkit-adapter-wagmi",
      "@reown/appkit-adapter-solana",
      "@reown/appkit-adapter-bitcoin",
      "@supabase/supabase-js",
    ],
  },
}));
