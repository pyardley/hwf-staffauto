import fs from 'node:fs';
import path from 'node:path';

const idPattern = /\b(?:ST-\d+\.\d+|PAPER-\d+|ONLINE-\d+|PUBJ-\d+|PUB-[A-Z]+-\d+)\b/g;

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function idsIn(directory, extensions) {
  const ids = new Set();
  for (const file of walk(directory).filter((name) => extensions.some((extension) => name.endsWith(extension)))) {
    for (const id of fs.readFileSync(file, 'utf8').match(idPattern) ?? []) {
      ids.add(id);
    }
  }
  return ids;
}

const specIds = idsIn(path.resolve('specs'), ['.md']);
const testIds = idsIn(path.resolve('tests'), ['.ts']);
const missing = [...testIds].filter((id) => !specIds.has(id)).sort();

if (missing.length > 0) {
  console.error(`Scenario ids in tests/ that are missing from specs/:\n${missing.join('\n')}`);
  process.exit(1);
}

console.log(`Checked ${testIds.size} scenario ids in tests/ against specs/.`);
