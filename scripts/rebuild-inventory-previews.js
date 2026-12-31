// Rebuild every local inv.png preview from thumbnails/<packId>/inventory.png.
//
//   node scripts/rebuild-inventory-previews.js [--concurrency N] [--pack id ...]
//
// Local masters only: archives are never downloaded. Use this after changing
// generateInventoryPreview so tracked in-repo masters stay current for local
// previews, then publish with upload-assets-all.js --inv-only.

const fs = require('node:fs');
const path = require('node:path');
const { generateInventoryPreview } = require('./extract-textures');

const MASTERS_DIR = path.join('thumbnails');

function parseArgs(argv) {
  const out = { concurrency: 6, packs: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--concurrency') out.concurrency = Math.max(1, Number(argv[++i]) || 1);
    else if (arg === '--pack') out.packs.push(argv[++i]);
    else throw new Error(`unknown argument: ${arg}`);
  }
  return out;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const directories = fs.readdirSync(MASTERS_DIR)
    .filter(name => fs.statSync(path.join(MASTERS_DIR, name)).isDirectory());
  const targets = (opts.packs.length ? opts.packs : directories)
    .filter(name => fs.existsSync(path.join(MASTERS_DIR, name, 'inventory.png')));
  if (opts.packs.length) {
    const unknown = opts.packs.filter(id => !targets.includes(id));
    if (unknown.length) throw new Error(`missing inventory.png for pack(s): ${unknown.join(', ')}`);
  }

  let done = 0;
  let failed = 0;
  const queue = [...targets];
  const worker = async () => {
    while (queue.length) {
      const packId = queue.shift();
      const dir = path.join(MASTERS_DIR, packId);
      try {
        await generateInventoryPreview(path.join(dir, 'inventory.png'), dir);
        const output = path.join(dir, 'inv.png');
        if (!fs.existsSync(output)) throw new Error('inv.png was not written');
        done++;
      } catch (error) {
        failed++;
        console.error(`${packId}: FAILED ${error.message}`);
      }
      if ((done + failed) % 200 === 0) console.log(`progress: ${done + failed}/${targets.length}`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(opts.concurrency, targets.length || 1) }, worker));
  console.log(`finished: ${done} rebuilt, ${failed} failed, ${targets.length} targeted`);
  if (failed) process.exitCode = 1;
}

if (require.main === module) main().catch(error => {
  console.error(`rebuild-inventory-previews: ${error.message}`);
  process.exit(1);
});
module.exports = { parseArgs };
