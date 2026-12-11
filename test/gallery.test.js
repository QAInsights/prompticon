const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const gallery = require('../scripts/build-gallery.js');
const packSharing = require('../pack-sharing.js');
const { DEFAULT_PROFILES } = require('../profile-packs.js');

test('escapeHtml neutralizes markup in pack content', () => {
  assert.equal(
    gallery.escapeHtml('<script>alert("x")</script>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
  );
});

test('each gallery pack page embeds a decodable share code with an install link', () => {
  for (const id of gallery.GALLERY_PACK_IDS) {
    const html = gallery.renderPackPage(id);
    assert.ok(html, `${id} page renders`);
    const match = html.match(/PROMPTICON1:[A-Za-z0-9_-]+/);
    assert.ok(match, `${id} page contains a share code`);
    const decoded = packSharing.decodePack(match[0]);
    assert.equal(decoded.ok, true);
    assert.equal(decoded.pack.name, DEFAULT_PROFILES[id].name);
    assert.equal(decoded.pack.quickReplies.length, DEFAULT_PROFILES[id].quickReplies.length);
    assert.ok(html.includes(gallery.INSTALL_LINKS[0].url), `${id} page carries the install link`);
    assert.ok(html.includes('<meta name="description"'), `${id} page has an SEO description`);
  }
});

test('index page links to every gallery pack and install target', () => {
  const html = gallery.renderIndexPage();
  for (const id of gallery.GALLERY_PACK_IDS) {
    assert.ok(html.includes(`${gallery.GALLERY_META[id].slug}.html`), `index links to ${id}`);
  }
  for (const link of gallery.INSTALL_LINKS) {
    assert.ok(html.includes(link.url), `index links to ${link.name}`);
  }
});

test('buildGallery writes index plus one page per pack', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prompticon-gallery-'));
  try {
    const written = gallery.buildGallery(dir);
    assert.equal(written.length, gallery.GALLERY_PACK_IDS.length + 1);
    for (const filePath of written) {
      assert.ok(fs.existsSync(filePath), `${filePath} exists`);
    }
    assert.ok(fs.existsSync(path.join(dir, 'index.html')));
    assert.ok(fs.existsSync(path.join(dir, 'code-review.html')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('gallery and generator stay out of the Firefox bundle scripts', () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.match(packageJson.scripts.gallery, /scripts\/build-gallery\.js/);
  assert.match(packageJson.scripts['lint:firefox'], /"gallery"/);
  assert.match(packageJson.scripts['pack:firefox'], /"gallery"/);
  assert.match(packageJson.scripts['pack:firefox'], /"scripts"/);
});