#!/usr/bin/env node
/* Checks that the treatments hub read from WordPress says exactly what the site's built-in copy says:
   run it right after the one-time import (scripts/export-procedures-hub.mjs | wp ndm procedures-hub-import),
   before anybody edits the page. It reads `ndm/v1/procedures-page`, turns it into the sections' words the
   way the site does (src/lib/procedures-hub-copy.ts) and compares that with src/config/procedures-hub.json.

     node scripts/check-procedures-hub.mjs http://localhost:8080/wp-json        (Node 23.6 or newer) */
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { hubCopyFromWordPress } from "../src/lib/procedures-hub-copy.ts";

const api = (process.argv[2] ?? "").replace(/\/+$/, "");
if (!api) {
  console.error("Give WordPress's REST address: node scripts/check-procedures-hub.mjs https://example.com/wp-json");
  process.exit(2);
}

const builtIn = JSON.parse(readFileSync(new URL("../src/config/procedures-hub.json", import.meta.url), "utf8"));
const answer = await fetch(`${api}/ndm/v1/procedures-page`);
if (!answer.ok) {
  console.error(`WordPress answered ${answer.status}: ${(await answer.text()).slice(0, 200)}`);
  process.exit(1);
}
const fromWordPress = hubCopyFromWordPress(await answer.json(), builtIn);

/* every place where the two differ, by its path */
const differences = [];
const walk = (a, b, path) => {
  if (isDeepStrictEqual(a, b)) return;
  if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[key], b[key], `${path}.${key}`);
  } else differences.push(`${path}\n    built-in:  ${JSON.stringify(a)}\n    WordPress: ${JSON.stringify(b)}`);
};
walk(builtIn, fromWordPress, "copy");

if (differences.length) {
  console.error(`${differences.length} difference(s):\n` + differences.join("\n"));
  process.exit(1);
}
console.log("Same: WordPress's Procedures page says exactly what the built-in copy says.");
