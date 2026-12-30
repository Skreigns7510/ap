
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const vm = require("vm");

const root = path.resolve("assets/projects");
const configFile = path.resolve("projects.js");
const output = path.resolve("project-assets.js");

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(configFile, "utf8"), sandbox);

const PROJECTS = sandbox.window.PROJECTS || [];

const imageExt = [".jpg", ".jpeg", ".png", ".webp", ".avif"];
const videoExt = [".mp4", ".webm", ".mov", ".m4v"];

function gitTime(file) {
  try {
    const relative = path.relative(process.cwd(), file).replace(/\\/g, "/");
    const result = execFileSync("git", [
      "log", "--diff-filter=A", "--format=%ct", "--", relative
    ], { encoding: "utf8" }).trim().split("\n").filter(Boolean);

    if (result.length) return Number(result[result.length - 1]);
  } catch {}

  return fs.statSync(file).mtimeMs / 1000;
}

function scan(folder, extensions, recursive = false) {
  if (!fs.existsSync(folder)) return [];

  let result = [];

  for (const name of fs.readdirSync(folder)) {
    const full = path.join(folder, name);
    const stat = fs.statSync(full);

    if (stat.isDirectory()) {
      if (recursive) result.push(...scan(full, extensions, true));
      continue;
    }

    if (extensions.includes(path.extname(name).toLowerCase())) {
      result.push({
        path: full.replace(/\\/g, "/").replace(/^.*?(assets\/)/, "assets/"),
        time: gitTime(full)
      });
    }
  }

  return result.sort((a, b) =>
    a.time - b.time || a.path.localeCompare(b.path)
  ).map(x => x.path);
}

const assets = {};

for (const p of PROJECTS) {
  const dir = path.join(root, p.folder);

  if (!fs.existsSync(dir)) continue;

  const cover = `assets/projects/${p.folder}/${p.cover}`;

  assets[p.folder] = {
    cover,
    visuals: scan(dir, imageExt).filter(file => file !== cover),
    drawings: scan(path.join(dir, "drawings"), imageExt, true),
    videos: scan(dir, videoExt, true)
  };
}

fs.writeFileSync(
  output,
  "window.PROJECT_ASSETS = " + JSON.stringify(assets, null, 2) + ";"
);

console.log("Project assets generated successfully.");
