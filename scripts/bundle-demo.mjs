#!/usr/bin/env node
// Prints an example project as one JSON document, the form the tools' web
// apps open with ?demo=<name> (served at uijig.com/demos/<name>.json):
//   {"name": "<name>", "files": {"<path>": "<text>"}, "blobs": {"<path>": "<base64>"}}
// Paths are relative to the example's folder, with forward slashes. Images
// and other binary files are blobs (Gantry's evidence frames); every other
// file is text. Only Node.js built-ins, so the site build needs nothing more.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve, sep } from "node:path";

const BINARY = new Set([".png", ".webp", ".jpg", ".jpeg", ".gif", ".ico", ".woff", ".woff2", ".wasm", ".zip", ".gz", ".pdf"]);
const SKIP = new Set([".git", "node_modules", ".DS_Store"]);

const dir = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !statSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
  console.error("Usage: node scripts/bundle-demo.mjs examples/<name>");
  process.exit(2);
}

const files = {};
const blobs = {};
const walk = (d) => {
  for (const name of readdirSync(d).sort()) {
    if (SKIP.has(name)) continue;
    const path = join(d, name);
    const rel = relative(dir, path).split(sep).join("/");
    if (statSync(path).isDirectory()) walk(path);
    else if (BINARY.has(extname(name).toLowerCase())) blobs[rel] = readFileSync(path).toString("base64");
    else files[rel] = readFileSync(path, "utf8");
  }
};
walk(dir);
process.stdout.write(JSON.stringify({ name: basename(dir), files, blobs }));
