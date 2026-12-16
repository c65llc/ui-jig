import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { loadTours, parseToursArgs, projectFiles, projectName, resolveProject } from "./capture.mjs";

const SHA = "0123456789abcdef0123456789abcdef01234567";

function site(tourYaml) {
  const root = mkdtempSync(join(tmpdir(), "tours-"));
  mkdirSync(join(root, "docs/tutorials/first"), { recursive: true });
  mkdirSync(join(root, "examples/demo/web"), { recursive: true });
  writeFileSync(join(root, "docs/tutorials/first/tour.yaml"), tourYaml);
  return root;
}

test("a tour may pin a project in another repository", () => {
  const root = site(`project: {repo: c65llc/ui-jig, commit: ${SHA}, path: examples/greenhouse}\nshots:\n  - {id: start, app: starboard}\n`);
  try {
    const [tour] = loadTours({ root, toursDir: "docs/tutorials" });
    assert.equal(tour.assetFolder, "first");
    assert.equal(projectName(tour.project), "greenhouse");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("malformed pinned projects name the field to fix", () => {
  const cases = [
    [`{repo: nope, commit: ${SHA}, path: a}`, /project.repo/],
    ["{repo: a/b, commit: main, path: a}", /full 40-character commit/],
    [`{repo: a/b, commit: ${SHA}, path: ../up}`, /project.path/],
    ["examples/missing", /not a folder of this repository/],
  ];
  for (const [project, message] of cases) {
    const root = site(`project: ${project}\nshots:\n  - {id: start, app: gantry}\n`);
    try {
      assert.throws(() => loadTours({ root, toursDir: "docs/tutorials" }), message);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test("nested step lists are checked like flat ones", () => {
  const root = site("project: examples/demo\nshots:\n  - {id: a, app: example, steps: [[{click: x}], [{teleport: y}]]}\n");
  try {
    assert.throws(() => loadTours({ root, toursDir: "docs/tutorials" }), /a step is one of/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a pinned project is downloaded once and read from the cache", () => {
  const root = mkdtempSync(join(tmpdir(), "tours-"));
  let downloads = 0;
  const download = (url, dest) => {
    downloads++;
    assert.equal(url, `https://codeload.github.com/c65llc/ui-jig/tar.gz/${SHA}`);
    mkdirSync(join(dest, "examples/greenhouse/docs"), { recursive: true });
    writeFileSync(join(dest, "examples/greenhouse/starboard.yaml"), "version: 1\n");
    writeFileSync(join(dest, "examples/greenhouse/docs/comp.png"), Buffer.from([1, 2, 3]));
  };
  const project = { repo: "c65llc/ui-jig", commit: SHA, path: "examples/greenhouse" };
  try {
    const dir = resolveProject(project, { root, cacheDir: join(root, "cache"), download });
    assert.equal(resolveProject(project, { root, cacheDir: join(root, "cache"), download }), dir);
    assert.equal(downloads, 1);
    const { files, blobs } = projectFiles(dir);
    assert.deepEqual(Object.keys(files), ["starboard.yaml"]);
    assert.deepEqual(blobs["docs/comp.png"], [1, 2, 3]);
    assert.throws(() => resolveProject({ ...project, path: "examples/none" }, { root, cacheDir: join(root, "cache"), download }), /has no folder examples\/none/);
    assert.ok(!existsSync(join(root, "cache", "c65llc__ui-jig", `${SHA}.partial`)));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the command line takes --tour, --shot, --fixture and --list", () => {
  assert.deepEqual(parseToursArgs(["--tour", "a", "--shot", "b"]), { tour: "a", shot: "b", fixture: null, list: false });
  assert.equal(parseToursArgs(["--list"]).list, true);
  assert.throws(() => parseToursArgs(["--nope"]), /Unknown argument --nope/);
  assert.throws(() => parseToursArgs(["--fixture", "/does/not/exist", "--tour", "a", "--shot", "b"]), /--fixture <existing directory>/);
});
