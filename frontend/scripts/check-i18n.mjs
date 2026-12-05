import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const dictDir = path.resolve(process.cwd(), "src/i18n/dictionaries");

function loadDictionary(fileName) {
  const fullPath = path.join(dictDir, fileName);
  const source = fs.readFileSync(fullPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;

  const mod = { exports: {} };
  const fn = new Function("exports", "module", transpiled);
  fn(mod.exports, mod);
  const exportName = fileName.replace(".ts", "");
  return mod.exports[exportName];
}

function collectKeys(obj, prefix = "") {
  const entries = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      entries.push([fullKey, value]);
    } else if (Array.isArray(value)) {
      value.forEach((item, idx) => {
        if (typeof item === "string") {
          entries.push([`${fullKey}[${idx}]`, item]);
        } else if (item && typeof item === "object") {
          entries.push(...collectKeys(item, `${fullKey}[${idx}]`));
        }
      });
    } else if (value && typeof value === "object") {
      entries.push(...collectKeys(value, fullKey));
    }
  }
  return entries;
}

const en = loadDictionary("en.ts");
const hi = loadDictionary("hi.ts");
const kn = loadDictionary("kn.ts");

const enMap = new Map(collectKeys(en));
const hiMap = new Map(collectKeys(hi));
const knMap = new Map(collectKeys(kn));

let errors = 0;

for (const [key, val] of enMap.entries()) {
  if (!val.trim()) {
    console.error(`EMPTY en key: ${key}`);
    errors++;
  }
  if (!hiMap.has(key) || !hiMap.get(key).trim()) {
    console.error(`MISSING/EMPTY hi key: ${key}`);
    errors++;
  }
  if (!knMap.has(key) || !knMap.get(key).trim()) {
    console.error(`MISSING/EMPTY kn key: ${key}`);
    errors++;
  }
}

console.log(`Checked ${enMap.size} translation keys across en, hi, kn.`);
if (errors > 0) {
  console.error(`i18n validation failed with ${errors} issue(s).`);
  process.exit(1);
}
console.log("All translation keys are present and non-empty across en, hi, and kn!");
