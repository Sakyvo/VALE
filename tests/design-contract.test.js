const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.join(__dirname, '..');
const css = () => fs.readFileSync(path.join(ROOT, 'assets', 'css', 'style.css'), 'utf-8');

function rootBlock(source) {
  const m = source.match(/:root \{([\s\S]*?)\n\}/);
  assert.ok(m, ':root block exists');
  return m[1];
}

test('design tokens are declared in :root', () => {
  const root = rootBlock(css());
  assert.match(root, /--surface: #dde7f1;/);
  assert.match(root, /--surface-deep: #b9cadd;/);
  assert.match(root, /--radius-action: 0px;/);
  assert.match(root, /--shadow-rest: 2px 2px 0 rgba\(0, ?0, ?0, ?\.15\);/);
  assert.match(root, /--shadow-lift: 4px 4px 0 rgba\(0, ?0, ?0, ?\.18\);/);
  assert.match(root, /--t-fast: 100ms;/);
  assert.match(root, /--t-base: 180ms;/);
});

test('surface hardcodes appear only as their token definitions', () => {
  const source = css();
  for (const hex of ['#dde7f1', '#b9cadd']) {
    const uses = source.split(hex).length - 1;
    assert.equal(uses, 1, `${hex} must appear exactly once (the token definition), found ${uses}`);
  }
});

function block(source, selector) {
  const start = source.indexOf(selector);
  assert.ok(start >= 0, `selector ${selector} exists`);
  const open = source.indexOf('{', start);
  const close = source.indexOf('}', open);
  return source.slice(open + 1, close);
}

test('interactive controls carry the action radius', () => {
  const source = css();
  for (const selector of ['\n.btn {', '\n.search-btn {', '#search-input,', '\n.sort-btn {', '\n.tab-btn {', '\n.form-group input {']) {
    const body = block(source, selector);
    assert.match(body, /var\(--radius-action\)/, `${selector.trim()} uses --radius-action`);
    assert.doesNotMatch(body, /border-radius: 0;/, `${selector.trim()} must not override the radius back to 0`);
  }
});

test('no blurred box-shadow remains anywhere', () => {
  const source = css();
  for (const m of source.matchAll(/box-shadow:([^;]+);/g)) {
    for (const layer of m[1].split(/,(?![^(]*\))/)) {
      if (/var\(--shadow-(rest|lift)\)/.test(layer) || /\bnone\b/.test(layer)) continue;
      const cleaned = layer.replace(/\([^)]*\)/g, '').replace(/inset/g, '');
      const lengths = cleaned.match(/-?(?:\d+(?:\.\d+)?px|0)(?=\s|$)/g) || [];
      const blur = lengths[2];
      assert.ok(!blur || blur === '0px' || blur === '0', `blurred shadow found: box-shadow:${m[1].trim()}`);
    }
  }
});

test('pack card elevation uses the hard shadow pair and hover lift', () => {
  const source = css();
  assert.match(block(source, '\n.pack-card {'), /box-shadow: var\(--shadow-rest\)/);
  const hover = block(source, '.pack-card:hover {');
  assert.match(hover, /box-shadow: var\(--shadow-lift\)/);
  assert.match(hover, /transform: translateY\(-2px\)/);
});

test('every corner stays square: no positive rounded radii', () => {
  const source = css();
  for (const m of source.matchAll(/border-radius:\s*([^;]+);/g)) {
    const value = m[1].trim();
    assert.match(value, /^(?:var\(--radius-action\)|0)(?:\s+(?:var\(--radius-action\)|0))*$/, 'non-square border-radius found: ' + value);
  }
});

test('containers stay square: no radius on cards, header, thumbnails', () => {
  const source = css();
  for (const selector of ['\nheader {', '\n.pack-card {', '\n.main-card {', '\n.sub-card {', '\n.preview-card {', '.list-grid .list-item {', '.pack-card .cover {', '\n.sbi-upload {', '\n.sbi-tools-card {', '\n.sbi-crops,']) {
    assert.doesNotMatch(block(source, selector), /border-radius/, `${selector.trim()} must stay square`);
  }
});

test('SBI controls adopt the action radius', () => {
  const source = css();
  for (const selector of ['\n.sbi-preset-btn {', '\n.sbi-action-btn {', '\n.sbi-search-input {', '\n.sbi-mode-toggle {', '\n.sbi-ai-badge {']) {
    const body = block(source, selector);
    assert.match(body, /var\(--radius-action\)/, `${selector.trim()} uses --radius-action`);
    assert.doesNotMatch(body, /border-radius: 0;/, `${selector.trim()} must not override the radius back to 0`);
  }
});

test('SBI tools buttons separate with a gap instead of negative-margin border fusion', () => {
  const source = css();
  assert.doesNotMatch(source, /\.sbi-tools-actions[^{]*\{[^}]*-2px/, 'no -2px fusion in sbi-tools-actions rules');
  assert.match(block(source, '\n.sbi-tools-actions {'), /gap: 8px/);
});

test('global focus-visible outline is defined with the accent', () => {
  const source = css();
  const m = source.match(/:focus-visible[^{]*\{([^}]*)\}/);
  assert.ok(m, 'a :focus-visible rule exists');
  assert.match(m[1], /outline: 2px solid var\(--accent\)/);
  assert.match(m[1], /outline-offset: 2px/);
});

test('every page references the same style.css cache buster', () => {
  const versions = new Map();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) {
        const m = fs.readFileSync(full, 'utf-8').match(/style\.css\?v=(\d+)/);
        if (m) versions.set(path.relative(ROOT, full), m[1]);
      }
    }
  };
  for (const top of ['index.html', 'pack.html']) {
    const m = fs.readFileSync(path.join(ROOT, top), 'utf-8').match(/style\.css\?v=(\d+)/);
    assert.ok(m, `${top} carries a style.css cache buster`);
    versions.set(top, m[1]);
  }
  for (const dir of ['admin', 'l', 'p', 'sbi']) walk(path.join(ROOT, dir));
  const unique = new Set(versions.values());
  assert.equal(unique.size, 1, `all pages must share one style.css version, found: ${[...unique].join(', ')}`);
});

test('modals carry the elevated card language with entrance motion', () => {
  const source = css();
  const content = block(source, '\n.modal-content {');
  assert.match(content, /border: 2px solid var\(--border\)/);
  assert.match(content, /box-shadow: var\(--shadow-lift\)/);
  assert.match(content, /animation: modal-in/);
  assert.match(source, /@keyframes modal-in/);
  const overlay = block(source, '\n.modal-overlay {');
  assert.match(overlay, /animation: fade-in/);
  const buttons = block(source, '\n.modal-buttons {');
  assert.match(buttons, /justify-content: flex-end/);
  assert.match(block(source, '.modal-buttons .btn {'), /margin: 0;/, 'modal buttons drop the default .btn margins');
});

test('long-form UI font is the repository-hosted Chill Pixels Maximal subset', () => {
  const source = css();
  assert.match(rootBlock(source), /--font-ui: 'Chill Pixels Maximal', -apple-system/);
  const face = source.match(/@font-face \{[^}]*Chill Pixels Maximal[^}]*\}/);
  assert.ok(face, '@font-face for Chill Pixels Maximal exists');
  assert.match(face[0], /chillpixels-maximal\.woff2/);
  assert.match(face[0], /font-display: swap;/);
  assert.equal(fs.existsSync(path.join(ROOT, 'assets', 'fonts', 'chillpixels-maximal.woff2')), true);
  assert.doesNotMatch(source, /MinecraftAE Soft|minecraft-ae-soft/, 'the old soft UI font is retired');
});

test('common controls and compact metadata use a local Inter font while display text stays unchanged', () => {
  const source = css();
  assert.match(rootBlock(source), /--font-ui-compact: 'Inter', var\(--font-ui\);/);
  const face = source.match(/@font-face \{[^}]*font-family: 'Inter'[^}]*\}/);
  assert.ok(face, '@font-face for Inter exists');
  assert.match(face[0], /inter-ui\.woff2/);
  assert.match(face[0], /font-weight: 100 900/);
  assert.match(source, /font-optical-sizing: auto/);

  const group = source.match(/([^{}]+)\{[^}]*font-family: var\(--font-ui-compact\);[^}]*\}/);
  assert.ok(group, 'compact font selector group exists');
  const selectors = group[1].split(',').map(selector => selector.trim());
  for (const selector of ['.nav-btn', '.nav-status', '.search-btn', '.btn', '.sort-btn', '.tab-btn', 'button', 'input', 'select', 'textarea', '.file-size', '.sub-card .original-name', '.in-lists', '.sbi-mode-toggle', '.sbi-crops > summary', '.sbi-debug > summary', '.sbi-breakdown > summary', '.sbi-history-list .sbi-no-results', '.list-card .list-count', '.list-grid .list-item .meta', '.overlay-badge', '.option-note', '.field-note', '.sbi-preset-label', '.sbi-tools-title', '.sbi-crops-section-title', '.sbi-crop-label', '.sbi-results-label', '.sbi-search-meta', '.sbi-history-meta > :not(.sbi-result-name)']) {
    assert.ok(selectors.includes(selector), selector + ' uses the compact font');
  }
  assert.equal(fs.existsSync(path.join(ROOT, 'assets', 'fonts', 'inter-ui.woff2')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'assets', 'fonts', 'Inter-OFL.txt')), true);
  assert.match(source, /body \{[\s\S]*?font-family: var\(--font-ui\)/, 'long-form UI text retains Chill Pixels Maximal');
  assert.match(block(source, '\n.pack-card .name {'), /font-family: var\(--font-mc\)/, 'pack identity keeps Minecraft AE');
});

test('admin/List reusable templates carry no inline style attributes', () => {
  for (const file of ['admin/index.html', 'l/index.html', 'assets/js/admin.js', 'assets/js/list.js', 'assets/js/pack-detail.js']) {
    const source = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    for (const [i, line] of source.split('\n').entries()) {
      if (line.includes('keep-inline:')) continue;
      assert.doesNotMatch(line, /style="/, `${file}:${i + 1} has an inline style`);
    }
  }
});

function mobileBlocks(source) {
  const blocks = [];
  const re = /@media \(max-width: 600px\) \{/g;
  let m;
  while ((m = re.exec(source))) {
    let depth = 1, i = re.lastIndex;
    while (depth > 0 && i < source.length) {
      if (source[i] === '{') depth++;
      else if (source[i] === '}') depth--;
      i++;
    }
    blocks.push(source.slice(re.lastIndex, i - 1));
  }
  return blocks.join('\n');
}

test('mobile: interactive controls reach 40px tap targets at 600px', () => {
  const mobile = mobileBlocks(css());
  for (const selector of ['.nav-icon-btn', '.sort-btn', '.tab-btn', '.btn', '.btn-compact', '.sbi-preset-btn', '.sbi-action-btn', '.sbi-mode-btn']) {
    const rule = mobile.match(new RegExp(`[^}]*${selector.replace('.', '\.')}[^{]*\{([^}]*)\}`));
    assert.ok(rule, `600px block styles ${selector}`);
    assert.match(rule[1], /min-height: 40px/, `${selector} reaches 40px tap target on mobile`);
  }
});

test('mobile: toasts span the viewport above the browser chrome', () => {
  const mobile = mobileBlocks(css());
  const stack = mobile.match(/#toast-stack \{([^}]*)\}/);
  assert.ok(stack, '600px block repositions #toast-stack');
  assert.match(stack[1], /env\(safe-area-inset-bottom\)/);
  assert.match(stack[1], /left: 16px/);
});

test('mobile: page gutters and modal padding follow the spacing scale', () => {
  const mobile = mobileBlocks(css());
  assert.match(mobile, /\.hero \{[^}]*padding: 40px 16px/, 'hero tightens to 16px gutters');
  assert.match(mobile, /\.explore-section \{[^}]*padding: 24px 16px/, 'explore section tightens');
  assert.match(mobile, /\.pack-detail \{[^}]*padding: 0 16px/, 'detail page tightens');
  assert.match(mobile, /\.modal-overlay \{[^}]*padding: 16px/, 'modals keep a gutter on small screens');
});

test('mobile: no horizontal overflow escape hatches on the page shell', () => {
  const source = css();
  assert.match(block(source, '\nbody {'), /overflow-x: hidden/, 'body clamps horizontal overflow');
  const mobile = mobileBlocks(source);
  assert.match(mobile, /\.pack-search-box \{[^}]*max-width: 100%/, 'list-detail search box stops using the desktop calc width');
});

test('homepage title uses the MinecraftAE Bold pack font with centered letter spacing', () => {
  const source = css();
  const title = block(source, '\n.site-title {');
  assert.match(title, /font-family: var\(--font-mc\)/);
  assert.match(title, /font-weight: normal/);
  assert.match(title, /letter-spacing: 8px/);
  assert.match(title, /text-indent: 8px/, 'trailing letter-space is compensated so the title reads centered');
});

test('grids cannot be widened past their container by long pack names', () => {
  const source = css();
  for (const selector of ['\n.pack-grid {', '\n.list-grid {']) {
    const body = block(source, selector);
    assert.match(body, /minmax\(0, 1fr\)/, `${selector.trim()} uses minmax(0, 1fr) so min-content cannot expand the track`);
    const tracks = (body.match(/grid-template-columns:([^;]*)/) || [])[1] || '';
    assert.doesNotMatch(tracks.replace(/minmax\(0, 1fr\)/g, ''), /\b1fr\b/, `${selector.trim()} has no bare 1fr track`);
  }
  for (const m of source.matchAll(/@media[^{]*\{[^@]*?\.(pack|list)-grid \{([^}]*)\}/g)) {
    if (/grid-template-columns/.test(m[2])) {
      assert.match(m[2], /minmax\(0, 1fr\)/, `responsive ${m[1]}-grid override also needs minmax(0, 1fr): ${m[2].trim()}`);
    }
  }
});

test('long unbroken pack names wrap inside cards', () => {
  const source = css();
  assert.match(block(source, '.pack-card .name {'), /overflow-wrap: anywhere/, 'card names break rather than push the card wider');
});

test('mobile: min-height controls center their label instead of leaving bottom padding', () => {
  const mobile = mobileBlocks(css());
  const rules = [...mobile.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(m => ({
    selectors: m[1].split(',').map(sel => sel.trim()),
    body: m[2],
  }));
  for (const selector of ['.nav-btn', '.tab-btn', '.sort-btn', '.btn', '.btn-compact', '.sbi-preset-btn', '.sbi-action-btn', '.sbi-mode-btn']) {
    const declared = rules.filter(r => r.selectors.includes(selector)).map(r => r.body).join(' ');
    assert.ok(declared, `600px block styles ${selector}`);
    assert.match(declared, /min-height: 40px/, `${selector} keeps its 40px tap target`);
    assert.match(declared, /display: (inline-)?flex/, `${selector} uses flex so the label centers vertically`);
    assert.match(declared, /align-items: center/, `${selector} centers its label`);
    assert.match(declared, /justify-content: center/, `${selector} centers its label horizontally`);
  }
});

test('section header row keeps its controls the same height', () => {
  const source = css();
  const headerRules = [...source.matchAll(/\n\.section-header \{([^}]*)\}/g)].map(m => m[1]).join(' ');
  assert.match(headerRules, /align-items: (center|stretch)/, 'tabs and sort button align on one baseline');
  assert.match(block(source, '\n.section-tabs {'), /align-items: (center|stretch)/);
});

test('overlay badge speaks the site overlay language and stays square', () => {
  const source = css();
  const badge = block(source, '\n.overlay-badge {');
  assert.match(badge, /#E53935/i, 'badge reuses the established overlay red');
  assert.doesNotMatch(badge, /#ffaa00/i, 'the foreign orange is gone');
  assert.doesNotMatch(badge, /rgba\(/, 'no translucency');
  assert.doesNotMatch(badge, /border-radius/, 'badges stay square like their container');
  const size = badge.match(/font-size: (\d+)px/);
  assert.ok(size && Number(size[1]) >= 12, `badge is legibly larger, got ${size && size[1]}px`);
});

test('every pack-card renderer draws the overlay badge', () => {
  const renderers = ['assets/js/main.js', 'assets/js/list.js'];
  for (const file of renderers) {
    const source = fs.readFileSync(path.join(ROOT, file), 'utf-8');
    assert.match(source, /overlay-badge/, `${file} renders the overlay badge`);
  }
});

test('AGENTS.md carries the homepage/List consistency rule', () => {
  const agents = fs.readFileSync(path.join(ROOT, 'AGENTS.md'), 'utf-8');
  assert.match(agents, /主页与 List/, 'the consistency rule is documented');
});

test('no emoji icons remain in site scripts', () => {
  const dir = path.join(ROOT, 'assets', 'js');
  const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.js') || file === 'transformers.min.js' || file === 'sbi_test.js') continue;
    const source = fs.readFileSync(path.join(dir, file), 'utf-8');
    for (const [i, line] of source.split('\n').entries()) {
      assert.doesNotMatch(line, emoji, `${file}:${i + 1} still uses an emoji icon`);
    }
  }
});

test('armour playback toggle is a styled class, not an inline style block', () => {
  const viewer = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'armor-viewer.js'), 'utf-8');
  assert.match(viewer, /armor-toggle-btn/, 'toggle uses a shared class');
  assert.doesNotMatch(viewer, /cssText/, 'no inline style block remains');
  assert.match(viewer, /aria-label|ariaLabel/, 'toggle names its action for assistive tech');
  const toggle = block(css(), '.armor-toggle-btn {');
  assert.match(toggle, /var\(--radius-action\)/, 'toggle follows the control language');
});

test('the stale DELETE PACK action is disabled, not left calling a dead path', () => {
  const detail = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'pack-detail.js'), 'utf-8');
  const live = detail.split('\n').filter(line => !line.trim().startsWith('//') && !line.trim().startsWith('*'));
  assert.ok(!live.some(line => line.includes('delete-pack-btn')), 'no live DELETE PACK wiring remains');
});

test('the orphaned list-detail script is gone', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, 'assets', 'js', 'list-detail.js')), 'dead script removed');
});

test('thumbnail references go through the asset base, not hardcoded repo paths', () => {
  const read = file => fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf-8');
  const helper = read('assets/js/asset-base.js');
  assert.match(helper, /VALE_LOCAL_ASSET_BASE/, 'helper declares the local-dev fallback base');
  assert.match(helper, /function valeAssetBaseUrl\(/, 'helper builds the per-pack base');
  assert.match(helper, /function valeAssetUrl\(/, 'helper builds per-file asset URLs');
  assert.match(helper, /encodeURIComponent/, 'helper encodes pack and file segments');
  for (const file of ['assets/js/pack-detail.js', 'assets/js/sbi.js', 'assets/js/admin.js']) {
    const source = read(file);
    assert.doesNotMatch(source, /['"`]\/thumbnails\//, `${file} hardcodes the in-repo thumbnail path`);
    assert.match(source, /valeAsset(Base)?Url\(/, `${file} builds thumbnail URLs through the helper`);
  }
  const generator = read('scripts/generate-index.js');
  assert.match(generator, /resolveAssetBase\(/, 'generator resolves the per-pack asset base');
  assert.match(generator, /buildAssetUrl\(/, 'generator stamps URLs through the shared constructor');
});

test('index and list data requests use a build-version cache key, not a per-request timestamp (issue 019)', () => {
  const read = file => fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf-8');
  const loader = read('assets/js/pack-loader.js');
  const list = read('assets/js/list.js');
  assert.doesNotMatch(loader, /index\.json\?t=/, 'pack-loader must not timestamp-bust index.json');
  assert.doesNotMatch(loader, /page-\$\{page\}\.json\?t=/, 'pack-loader must not timestamp-bust page data');
  assert.doesNotMatch(list, /lists\.json\?t=/, 'list.js must not timestamp-bust lists.json');
  assert.match(loader, /VALE_INDEX_VERSION/, 'pack-loader uses a build-version cache key');
  assert.match(loader, /data\/index\.json\?v=' \+ VALE_INDEX_VERSION/, 'index.json fetched with the version key');
  assert.match(list, /VALE_LISTS_VERSION/, 'list.js uses a build-version cache key');
  assert.match(list, /lists\.json\?v=' \+ VALE_LISTS_VERSION/, 'lists.json fetched with the version key');
});

test('homepage index.json omits fields the card renderer does not consume (issue 019)', () => {
  const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'index.json'), 'utf-8'));
  assert.ok(idx.items && idx.items.length, 'index has items');
  for (const item of idx.items) {
    assert.equal(item.id, undefined, 'index items drop the unused id field');
    assert.equal(item.description, undefined, 'index items drop the unused description field');
    assert.ok(item.name && item.displayName && item.coloredName && item.cover && item.packPng && item.lists,
      'index items keep the render/search fields');
  }
});

test('test list is hidden from list navigation (issue 019)', () => {
  const list = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'list.js'), 'utf-8');
  assert.match(list, /l\.name !== 'test'/, 'list navigation filters out the test scaffold list');
});

test('a pack whose name is only symbols still renders a non-empty label (021)', () => {
  const generator = fs.readFileSync(path.join(ROOT, 'scripts', 'generate-index.js'), 'utf-8');
  assert.match(generator, /coloredName: toColoredHtml\(e\.originalName\) \|\| e\.packId/,
    'coloredName falls back to the pack id instead of rendering an empty label');
});

test('the cover is a wide HUD strip: cards use three columns of 26:7 cover', () => {
  const source = css();
  const grid = block(source, '\n.pack-grid {');
  assert.match(grid, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/, 'the grid is three columns');
  assert.doesNotMatch(source, /@media \(max-width: 1200px\) \{ \.pack-grid/, 'the 1200px grid override is gone');
  assert.match(source, /@media \(max-width: 900px\) \{ \.pack-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \} \}/);
  assert.match(source, /\.pack-grid \{ grid-template-columns: minmax\(0, 1fr\); \}/, 'one column on phones');

  assert.match(block(source, '\n.pack-card .cover {'), /aspect-ratio: 26 \/ 7;/, 'cover keeps the strip ratio');
  assert.match(block(source, '\n.pack-card .cover {'), /object-fit: contain;/, 'all cover edges remain visible');
  // A fractional card width leaves a sub-pixel sliver beside a contained image; it has to
  // be the strip's own sky, not the pale panel tint.
  assert.match(block(source, '\n.pack-card .cover {'), /background-color: #87CEEB;/, 'letterbox sliver is sky blue');
  assert.match(block(source, '\n.sbi-result-cover {'), /background-color: #87CEEB;/);
  assert.match(block(source, '\n.sbi-history-thumb {'), /background-color: #87CEEB;/);
  assert.match(block(source, '\n.pack-card .placeholder {'), /aspect-ratio: 26 \/ 7;/, 'the skeleton keeps the strip ratio');
});

test('SBI thumbnails size by height so the strip is never cropped', () => {
  const source = css();
  const resultCover = block(source, '\n.sbi-result-cover {');
  assert.match(resultCover, /width: auto;/, 'result cover takes its width from the image');
  assert.match(resultCover, /height: 100%;/, 'result cover fits within the row borders');
  assert.doesNotMatch(resultCover, /object-fit: cover/, 'result cover must not crop');

  const historyThumb = block(source, '\n.sbi-history-thumb {');
  assert.match(historyThumb, /width: auto;/, 'history thumb takes its width from the image');
  assert.match(historyThumb, /height: 52px;/);
  assert.doesNotMatch(historyThumb, /object-fit: cover/, 'history thumb must not crop');

  assert.match(source, /\.sbi-result-cover \{ height: 100%; \}/, 'mobile result cover keeps the ratio');
});

test('Chill Pixels UI font, copy casing, compact controls, and detail cover contract', () => {
  const source = css();
  assert.match(rootBlock(source), /--font-ui: 'Chill Pixels Maximal'/);
  assert.match(source, /@font-face \{[^}]*font-family: 'Chill Pixels Maximal'[^}]*chillpixels-maximal\.woff2/);
  assert.match(source, /font-size: 14px/);
  assert.match(source, /text-transform: lowercase/);
  assert.match(source, /\.main-card-info h1,[\s\S]*?text-transform: none/);
  assert.match(source, /\.admin-pack-name,[\s\S]*?\.sbi-result-name/);
  assert.match(block(source, '\n.list-grid .list-item .name {'), /font-family: var\(--font-ui\)/);
  assert.match(source, /\.list-grid \.list-item \.name[\s\S]*?text-transform: lowercase/);
  assert.match(block(source, '\n.pack-card .name {'), /font-family: var\(--font-mc\)/);

  const detail = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'pack-detail.js'), 'utf-8');
  assert.match(detail, /<h2>preview<\/h2>\s*<img class="pack-detail-cover"[\s\S]*?<div class="preview-grid">/, 'detail cover sits below preview above the square cards');
  assert.doesNotMatch(detail, /inventory-card|inv\.png|VALE_INV_VERSION/, 'the inv.png preview card is temporarily hidden on detail pages');
  assert.doesNotMatch(detail, /gui-preview/, 'the failed GUI preview stays removed');
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'pack.html'), 'utf-8'), /gui-preview\.js|inventory-preview\.js/);
  assert.match(detail, /inLists\.length \? `<p class="in-lists">/);
  assert.doesNotMatch(block(source, '\n.preview-grid {'), /width|height/);
  assert.doesNotMatch(detail, /pack\.displayName\.toLowerCase\(\)|packName\.toLowerCase\(\)/);
  assert.match(source, /\.list-grid \.list-item \.name[\s\S]*?font-family: var\(--font-ui\)/);
  assert.match(source, /\.pack-card \.name \{[\s\S]*?font-family: var\(--font-mc\)/);
  assert.match(detail, /pack\.coloredName \|\| pack\.displayName/);
});

test('header mark fills its square frame and explore/list tabs center their labels', () => {
  const source = css();
  const logo = block(source, '\n.logo-mark {');
  assert.match(logo, /width: 100%/);
  assert.match(logo, /height: 100%/);
  assert.match(logo, /object-fit: contain/);
  assert.doesNotMatch(logo, /transform:/, 'logo image is not zoom-cropped');
  const tab = block(source, '\n.tab-btn {');
  assert.match(tab, /display: inline-flex/);
  assert.match(tab, /align-items: center/);
  assert.match(tab, /justify-content: center/);
  assert.match(tab, /line-height: 1/);
});

test('pack preview section frames its heading, HUD cover, and preview cards', () => {
  const source = css();
  const preview = block(source, '\n.preview-section {');
  assert.match(preview, /border: 2px solid var\(--border\)/);
  assert.match(preview, /padding: 16px/);
  const detail = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'pack-detail.js'), 'utf-8');
  assert.match(detail, /<div class="preview-section">\s*<h2>preview<\/h2>\s*<img class="pack-detail-cover"[\s\S]*?<div class="preview-grid">/);
  assert.match(block(source, '\n.pack-detail-cover {'), /width: 100%[\s\S]*?height: auto/);
  assert.match(block(source, '\n.preview-card {'), /aspect-ratio: 1/);
});

test('header is the 64px black title bar and homepage search is centered full width', () => {
  const source = css();
  const header = block(source, '\nheader {');
  assert.match(header, /height: 64px/);
  assert.match(header, /background: var\(--bg-header\)/);
  assert.match(header, /border-bottom: 2px solid var\(--border\)/);
  const logoFrame = block(source, '\n.logo {');
  assert.match(logoFrame, /display: inline-flex/);
  assert.match(logoFrame, /width: 40px/);
  assert.match(logoFrame, /height: 40px/);
  const mark = block(source, '\n.logo-mark {');
  assert.match(mark, /width: 100%/);
  assert.match(mark, /height: 100%/);
  assert.match(mark, /object-fit: contain/);
  assert.doesNotMatch(mark, /transform:/);
  const read = file => fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf-8');
  for (const file of ['index.html', 'pack.html', '404.html', 'admin/index.html', 'l/index.html', 'sbi/index.html', 'sbi/history/index.html']) {
    assert.match(read(file), /<a href="\/" class="logo"[^>]*><img class="logo-mark" src="\/favicon\.png" alt="VALE"/, file + ' uses the favicon flower header mark');
    assert.doesNotMatch(read(file), /class="logo"[^>]*>VALE<\/a>/, file + ' retires the text wordmark');
  }
  for (const file of fs.readdirSync(path.join(ROOT, 'l')).filter(name => fs.existsSync(path.join(ROOT, 'l', name, 'index.html')))) {
    assert.match(read('l/' + file + '/index.html'), /class="logo-mark" src="\/favicon\.png"/, 'l/' + file + ' uses the favicon flower header mark');
  }
  assert.match(read('assets/js/list.js'), /<img class="logo-mark" src="\/favicon\.png" alt="VALE"/, 'list page template uses the favicon flower header mark');
  const hero = block(source, '\n.hero {');
  assert.match(hero, /text-align: center/);
  const search = block(source, '\n.search-box {');
  assert.match(search, /justify-content: center/);
  assert.match(search, /max-width: 500px/);
  assert.match(search, /margin: 0 auto/);
  const explore = block(source, '\n.explore-section {');
  assert.doesNotMatch(explore, /max-width/);
  assert.match(explore, /padding: 24px/);
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf-8');
  assert.match(index, /<section class="hero">[\s\S]*?<h1 class="site-title">VALE<\/h1>[\s\S]*?id="search-input"/);
});

test('Lists index uses the centered hero and list detail hides it', () => {
  const index = fs.readFileSync(path.join(ROOT, 'l', 'index.html'), 'utf-8');
  assert.match(index, /<section class="hero hero-compact">/);
  const listJs = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'list.js'), 'utf-8');
  assert.match(listJs, /querySelector\('\.hero'\)/);
});

test('primary download buttons keep white text on hover and active', () => {
  const source = css();
  for (const selector of ['.btn-primary:hover {', '.btn-primary:active {']) {
    assert.match(block(source, selector), /color: #fff/, selector + ' keeps white label');
  }
  assert.doesNotMatch(source, /\na:hover \{/, 'no bare global anchor hover override');
});

test('404 and maintenance fallback follow the blue theme', () => {
  const page404 = fs.readFileSync(path.join(ROOT, '404.html'), 'utf-8');
  assert.match(page404, /style\.css\?v=\d+/);
  assert.match(page404, /class="logo-mark" src="\/favicon\.png"/);
  const auth = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'auth.js'), 'utf-8');
  assert.match(auth, /background:#d4e0ec/);
  assert.match(auth, /Chill Pixels Maximal/);
  assert.match(auth, /chillpixels-maximal\.woff2/);
  assert.match(auth, /service in maintenance/);
});

test('mirror URLs use ghproxy.io in generator, backfill and generated data', () => {
  const read = file => fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf-8');
  const generator = read('scripts/generate-index.js');
  assert.doesNotMatch(generator, /ghfast\.top/);
  assert.match(generator, /https:\/\/ghproxy\.io\/https:\/\/raw\.githubusercontent\.com\/Sakyvo/);
  const backfill = read('scripts/backfill-item-textures.js');
  assert.doesNotMatch(backfill, /ghfast\.top/);
  assert.match(backfill, /https:\/\/ghproxy\.io\/https:\/\/raw\.githubusercontent\.com\/Sakyvo/);
  const sample = JSON.parse(read('data/packs/01.json'));
  assert.match(sample.downloads.mirror, /^https:\/\/ghproxy\.io\//);
});

test('changed shared CSS and JS carry bumped cache versions site-wide', () => {
  const read = file => fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf-8');
  for (const file of ['index.html', 'pack.html', '404.html', 'admin/index.html', 'l/index.html', 'sbi/index.html', 'sbi/history/index.html']) {
    assert.match(read(file), /style\.css\?v=59/, file + ' loads style.css?v=59');
  }
  for (const file of ['index.html', 'pack.html', 'admin/index.html', 'l/index.html', 'sbi/index.html', 'sbi/history/index.html']) {
    assert.match(read(file), /auth\.js\?v=10/, file + ' loads auth.js?v=10');
  }
  assert.match(read('pack.html'), /pack-detail\.js\?v=15/, 'pack.html loads pack-detail.js?v=15');
  for (const file of fs.readdirSync(path.join(ROOT, 'l')).filter(name => fs.existsSync(path.join(ROOT, 'l', name, 'index.html'))) ) {
    assert.match(read('l/' + file + '/index.html'), /list\.js\?v=16/, 'l/' + file + ' loads list.js?v=16');
  }
  const listJs = read('assets/js/list.js');
  assert.match(listJs, /style\.css\?v=59/);
  assert.match(listJs, /auth\.js\?v=10/);
  assert.match(listJs, /list\.js\?v=16/);
  const sampleP = read('p/Eum3_Blue_Edit_by_Kyeick/index.html');
  assert.match(sampleP, /style\.css\?v=59/);
  assert.match(sampleP, /pack-detail\.js\?v=15/);
});

test('no renderer or stylesheet still plays multi-frame covers', () => {
  const read = file => fs.readFileSync(path.join(ROOT, ...file.split('/')), 'utf-8');
  for (const file of ['assets/js/main.js', 'assets/js/list.js', 'assets/js/pack-loader.js']) {
    assert.doesNotMatch(read(file), /animated-cover/, `${file} must not build an animated cover`);
    assert.doesNotMatch(read(file), /naturalWidth \/ 2/, `${file} must not infer frames from a 2:1 cover`);
  }
  assert.doesNotMatch(css(), /animated-cover/, 'the animated-cover rules are gone');
});
