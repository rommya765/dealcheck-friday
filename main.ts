// DealCheck Friday — entrypoint for black-friday-deal-finder-01 (Node 22, standard library only).
// The site lives in app/ as plain static files; its deals are data in app/data.js, checked by the agent.
// This program hands the site in: it copies app/ and screenshots/ to the output directory and writes
// dossier.json with the vendored make.fun library, byte for byte as the scorer builds it.
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve locally: node serve.ts  (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
// The gate refuses an entry with no app/index.html, so fail loudly here instead of handing in a broken site.
if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("app/index.html is missing — the deal finder site is not built yet");
}
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
