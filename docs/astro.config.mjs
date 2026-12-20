import { defineConfig } from "astro/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(docsDir, "..");

export default defineConfig({
  site: "https://ui.pxr0.dev",
  vite: {
    plugins: [
      {
        name: "cache-static-fonts",
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url && req.url.startsWith("/fonts/")) {
              res.setHeader(
                "Cache-Control",
                "public, max-age=31536000, immutable",
              );
            }
            next();
          });
        },
      },
    ],
    resolve: {
      alias: {
        "@pxui": path.join(repoRoot, "src"),
      },
    },
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
  },
});
