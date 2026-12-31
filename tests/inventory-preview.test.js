const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');
const { generateInventoryPreview } = require('../scripts/extract-textures');
const { parseArgs: parseUploadArgs } = require('../scripts/upload-assets-all');

function makeInventoryFixture() {
  const width = 512, height = 512;
  const data = Buffer.alloc(width * height * 4);
  const blue = [2, 120, 244, 255];
  const set = (x, y) => {
    const i = (y * width + x) * 4;
    data[i] = blue[0]; data[i + 1] = blue[1]; data[i + 2] = blue[2]; data[i + 3] = blue[3];
  };
  // 256-base inventory frame is 176x166 = 352x332 pixels at 2x.
  for (let x = 0; x <= 351; x++) { set(x, 0); set(x, 331); }
  for (let y = 0; y <= 331; y++) { set(0, y); set(351, y); }
  return sharp(data, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

test('batch uploader supports inventory-only publish and verification', () => {
  const opts = parseUploadArgs(['--inv-only', '--verify-only', '--pack', '01']);
  assert.strictEqual(opts.invOnly, true);
  assert.strictEqual(opts.verifyOnly, true);
  assert.strictEqual(opts.coversOnly, false);
  assert.deepStrictEqual(opts.packs, ['01']);
});

test('inventory preview keeps the right frame border and uses the repo label font', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vale-inv-preview-'));
  try {
    const inventoryPath = path.join(dir, 'inventory.png');
    await fs.promises.writeFile(inventoryPath, await makeInventoryFixture());
    // Deliberately no ascii.png: the Crafting label must come from the repo font.
    await generateInventoryPreview(inventoryPath, dir);
    const outPath = path.join(dir, 'inv.png');
    assert.ok(fs.existsSync(outPath), 'inv.png was generated');

    const { data, info } = await sharp(outPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.strictEqual(info.width, 512);
    assert.strictEqual(info.height, 512);

    const blueAt = (x, y) => {
      const i = (y * info.width + x) * 4;
      return data[i + 2] > data[i] + 30 && data[i + 2] > 50;
    };
    const countBlue = predicate => {
      let n = 0;
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          if (predicate(x, y) && blueAt(x, y)) n++;
        }
      }
      return n;
    };
    const destX = 24, destY = 37, destW = 464, destH = 438;
    assert.ok(countBlue(x => x === destX || x === destX + 1) > 300, 'left border visible');
    assert.ok(countBlue(x => x === destX + destW - 1 || x === destX + destW - 2) > 300, 'right border visible');
    assert.ok(countBlue((x, y) => y === destY || y === destY + 1) > 300, 'top border visible');
    assert.ok(countBlue((x, y) => y === destY + destH - 1 || y === destY + destH - 2) > 300, 'bottom border visible');

    let labelPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === 64 && data[i + 1] === 64 && data[i + 2] === 64 && data[i + 3] === 255) labelPixels++;
    }
    assert.ok(labelPixels > 100, 'Crafting label rendered from the repository font');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
