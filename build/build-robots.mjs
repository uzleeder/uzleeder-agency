// Builds /team-robots.js (the 3D teammates on /team) from build/robots/team-robots.src.js, bundled with three.js.
// Needs esbuild and three, installed without touching package.json:
//   npm i --no-save esbuild@0.25 three@0.187.0 && node build/build-robots.mjs
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const r = await build({
  entryPoints: [path.join(ROOT, "build/robots/team-robots.src.js")],
  outfile: path.join(ROOT, "team-robots.js"),
  bundle: true, format: "iife", minify: true, target: ["es2019"], legalComments: "inline", metafile: true,
  banner: { js: "/* UzLeeder team robots — built from build/robots/team-robots.src.js by build/build-robots.mjs. Includes three.js (MIT License, Copyright 2010-2026 three.js authors). */" }
});
const out = Object.values(r.metafile.outputs)[0];
console.log("wrote team-robots.js", Math.round(out.bytes / 1024) + " KB");
