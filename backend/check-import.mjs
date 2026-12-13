// Run from the backend folder:  node check-imports.mjs
// Lists every relative import in src/ that points to a file that doesn't exist.
import fs from "fs";
import path from "path";

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? e.name === "node_modules" ? [] : walk(path.join(dir, e.name))
      : e.name.endsWith(".js") ? [path.join(dir, e.name)] : []
  );

let problems = 0;
for (const file of walk("src")) {
  const code = fs.readFileSync(file, "utf8");
  const re = /(?:from\s+|import\s*\(\s*|import\s+)["'](\.{1,2}\/[^"']+)["']/g;
  for (const m of code.matchAll(re)) {
    const target = path.resolve(path.dirname(file), m[1]);
    if (fs.existsSync(target)) continue;
    problems++;
    const dir = path.dirname(target);
    const base = path.basename(target).toLowerCase();
    const near = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((f) => f.toLowerCase().replace(/\.js$/, "").includes(base.replace(/\.js$/, "")) || base.replace(/\.js$/, "").includes(f.toLowerCase().replace(/\.js$/, "")))
      : [];
    console.log(`${file}\n   imports  ${m[1]}\n   ${near.length ? "similar files there: " + near.join(", ") : fs.existsSync(dir) ? "no similar file in " + path.relative(".", dir) : "folder " + path.relative(".", dir) + " does not exist"}\n`);
  }
}
console.log(problems ? `${problems} broken import(s).` : "All relative imports resolve.");