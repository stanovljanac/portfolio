// Prerenders the React app into the built pages (index.html and
// projects/index.html), so each ships its real content (not an empty
// <div id="root">), then fills in the site URL and the JSON-LD, and checks
// for leftover [[…]] placeholders.
// Runs after `vite build` and `vite build --ssr src/entry-server.tsx`.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { findPlaceholders, isStrict } from "./placeholders.mjs";

// Final public origin of the site — used in canonical, og:url/og:image,
// JSON-LD, sitemap.xml and robots.txt.
const SITE_URL = "https://mihailobuilds.com";

const root = process.cwd();
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const { render, personJsonLd } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

/* Each page: its built HTML file, what App renders there, and whether it
   carries the Person JSON-LD (the home page only). */
const PAGES = [
  { file: "index.html", page: "home", jsonLd: true },
  { file: "projects/index.html", page: "projects", jsonLd: false },
];

for (const p of PAGES) {
  const file = path.join(dist, p.file);
  let html = fs.readFileSync(file, "utf8");
  const markers = ["<!--app-html-->", ...(p.jsonLd ? ["<!--json-ld-->"] : [])];
  for (const marker of markers) {
    if (!html.includes(marker)) throw new Error(`Missing ${marker} in ${p.file}`);
  }
  html = html.replace("<!--app-html-->", render(p.page));
  if (p.jsonLd) html = html.replace("<!--json-ld-->", `<script type="application/ld+json">${personJsonLd(SITE_URL)}</script>`);
  fs.writeFileSync(file, html.replaceAll("__SITE_URL__", SITE_URL));
}

for (const f of ["sitemap.xml", "robots.txt"]) {
  const file = path.join(dist, f);
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replaceAll("__SITE_URL__", SITE_URL));
}

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerendered ${PAGES.map((p) => p.file).join(", ")}`);

const leftovers = [];
for (const f of [...PAGES.map((p) => p.file), "sitemap.xml", "robots.txt"]) {
  const found = findPlaceholders(fs.readFileSync(path.join(dist, f), "utf8"));
  if (found.length) leftovers.push(`  ${f}: ${found.join(", ")}`);
}
if (leftovers.length) {
  const msg = "Placeholders left — fill these in before production:\n" + leftovers.join("\n");
  if (isStrict(process.env)) {
    console.error(`\n✖ ${msg}\n`);
    process.exit(1);
  }
  console.warn(`\n⚠ ${msg}\n`);
}
