
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve("assets/projects");
const configFile = path.resolve("projects.js");

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(configFile, "utf8"), sandbox);

const PROJECTS = sandbox.window.PROJECTS || [];
const imageExt = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

function renameImages(folder, excluded = []) {
  if (!fs.existsSync(folder)) return;

  const files = fs.readdirSync(folder)
    .map(name => {
      const full = path.join(folder, name);
      const stat = fs.statSync(full);
      return { name, full, stat };
    })
    .filter(file =>
      file.stat.isFile() &&
      imageExt.includes(path.extname(file.name).toLowerCase()) &&
      !excluded.includes(file.name)
    )
    .sort((a, b) =>
      a.stat.birthtimeMs - b.stat.birthtimeMs ||
      a.stat.mtimeMs - b.stat.mtimeMs ||
      a.name.localeCompare(b.name)
    );

  // Temporarily rename everything to prevent filename collisions.
  const temporary = files.map((file, i) => {
    const temp = path.join(folder, `__temp_${i}_${Date.now()}${path.extname(file.name)}`);
    fs.renameSync(file.full, temp);
    return { temp, ext: path.extname(file.name) };
  });

  // Apply final sequential names.
  temporary.forEach((file, i) => {
    const number = String(i + 1).padStart(2, "0");
    const destination = path.join(folder, `${number}${file.ext}`);
    fs.renameSync(file.temp, destination);
    console.log(`  ${path.basename(destination)}`);
  });
}

for (const project of PROJECTS) {
  const folder = path.join(root, project.folder);

  if (!fs.existsSync(folder)) continue;

  console.log(`\n${project.name}`);

  // Keep the manually selected cover unchanged.
  renameImages(folder, [project.cover]);

  // Drawings get their own numbering.
  renameImages(path.join(folder, "drawings"));
}

console.log("\nImage renaming complete.");
