#!/usr/bin/env node
// Replays the walkthrough tours and writes their screenshots. The runner is the
// site kit's (@uijig/site-kit/tours), which the tool sites use for their own
// tutorials; this file names where uijig.com keeps its tours and pictures.
//
// A tour is content/walkthroughs/<article>/tour.yaml. Each shot is written to
// public/walkthroughs/<asset-folder>/<id>.webp. See scripts/tours/README.md.
//
//   node scripts/tours/capture.mjs                    every tour
//   node scripts/tours/capture.mjs --tour calendar    one tour
//   node scripts/tours/capture.mjs --tour calendar --shot month-light
//   node scripts/tours/capture.mjs --list             print the shots, capture nothing
//
// The tools' apps are their built web/app/dist folders, named by
// STARBOARD_APP, GANTRY_APP and AIRFRAME_APP, or found in .tours/apps/<tool>
// (scripts/tours/build-apps.sh builds them there).

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { loadTours as loadSiteTours, runToursCli } from "@uijig/site-kit/tours";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OPTIONS = {
  root: ROOT,
  toursDir: "content/walkthroughs",
  outDir: "public/walkthroughs",
  appsDir: ".tours/apps",
  appsHint: "run sh scripts/tours/build-apps.sh",
};

/** loadTours reads uijig.com's tours, or only the named article's. */
export function loadTours(only) {
  return loadSiteTours({ root: ROOT, toursDir: OPTIONS.toursDir, only });
}

if (import.meta.url === `file://${process.argv[1]}`) await runToursCli(OPTIONS);
