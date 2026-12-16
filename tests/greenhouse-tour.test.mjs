import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { loadTours } from "../scripts/tours/capture.mjs";

test("the Greenhouse tour writes shots to their published URLs", () => {
  const [tour] = loadTours("end-to-end");
  const article = readFileSync(new URL("../content/walkthroughs/end-to-end/index.md", import.meta.url), "utf8");

  assert.equal(tour.project, "examples/greenhouse");
  assert.equal(tour.assetFolder, "suite");
  assert.deepEqual(new Set(tour.shots.map((shot) => shot.app)), new Set(["airframe", "starboard", "gantry", "example"]));
  assert.deepEqual(
    new Set(tour.shots.filter((shot) => shot.staged).map((shot) => shot.id)),
    new Set(["airframe-lint-fail", "gantry-ledger", "gantry-ruling", "gantry-defects"]),
  );
  const articleShots = [...article.matchAll(/\/walkthroughs\/suite\/([a-z0-9-]+)\.webp/g)].map((match) => match[1]);
  assert.deepEqual(new Set(tour.shots.map((shot) => shot.id)), new Set(articleShots));

  for (const shot of tour.shots) {
    const asset = `/walkthroughs/${tour.assetFolder}/${shot.id}.webp`;
    assert.ok(existsSync(new URL(`../public${asset}`, import.meta.url)), `${shot.id} has an existing published file`);
    assert.ok(article.includes(asset), `${shot.id} is used in the walkthrough`);
  }
});

test("walkthroughs without an asset folder keep using the article name", () => {
  const [tour] = loadTours("model-shop");
  assert.equal(tour.assetFolder, "model-shop");
});

test("a staged shot requires an explicit prepared fixture", () => {
  const script = fileURLToPath(new URL("../scripts/tours/capture.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [script, "--tour", "end-to-end", "--shot", "gantry-ledger"], { encoding: "utf8" });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /end-to-end\/gantry-ledger requires --fixture/);
});
