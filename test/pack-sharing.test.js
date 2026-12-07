const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const packSharing = require('../pack-sharing.js');
const { DEFAULT_PROFILES } = require('../profile-packs.js');

const root = path.join(__dirname, '..');

test('encodePack and decodePack round-trip emojis, labels, text, and longPressText', () => {
  const sample = {
    icon: '🚀',
    name: 'Senior Dev Pack',
    quickReplies: [
      { emoji: '🐛', label: 'Root cause', text: 'Find the root cause.', longPressText: 'Find root cause + write a regression test.' },
      { emoji: '🔎', label: 'Simplify', text: 'Simplify: {{selection}}' }
    ]
  };

  const code = packSharing.encodePack(sample);
  assert.ok(code.startsWith(packSharing.PACK_CODE_PREFIX));

  const decoded = packSharing.decodePack(code);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.pack.icon, '🚀');
  assert.equal(decoded.pack.name, 'Senior Dev Pack');
  assert.deepEqual(decoded.pack.quickReplies, sample.quickReplies);
});

test('decodePack extracts PROMPTICON1 codes embedded inside shared messages and accepts raw JSON', () => {
  const msg = packSharing.buildPackShareMessage(DEFAULT_PROFILES.developer);
  assert.match(msg, /Developer Prompticon Pack/);

  const fromMsg = packSharing.decodePack(msg);
  assert.equal(fromMsg.ok, true);
  assert.equal(fromMsg.pack.name, 'Developer');
  assert.equal(fromMsg.pack.quickReplies.length, DEFAULT_PROFILES.developer.quickReplies.length);

  const json = packSharing.exportPackJson(DEFAULT_PROFILES.quiz);
  const fromJson = packSharing.decodePack(json);
  assert.equal(fromJson.ok, true);
  assert.equal(fromJson.pack.name, 'Quiz');
  assert.equal(fromJson.pack.quickReplies.length, 5);
});

test('decodePack safely rejects malformed or empty inputs and sanitizes untrusted packs', () => {
  assert.equal(packSharing.decodePack('').ok, false);
  assert.equal(packSharing.decodePack('not valid json').ok, false);
  assert.equal(packSharing.decodePack('PROMPTICON1:!!!invalid!!!').ok, false);
  assert.equal(packSharing.decodePack(JSON.stringify({ name: 'Empty', quickReplies: [] })).ok, false);

  const sanitized = packSharing.sanitizePack({
    name: '  ' + 'A'.repeat(100),
    icon: '',
    quickReplies: [
      { emoji: '', label: '', text: '   ' },
      { emoji: '✨', label: '', text: 'Review this carefully' }
    ]
  });
  assert.equal(sanitized.ok, true);
  assert.equal(sanitized.pack.name.length, 40);
  assert.equal(sanitized.pack.icon, '📦');
  assert.equal(sanitized.pack.quickReplies.length, 1);
  assert.equal(sanitized.pack.quickReplies[0].label, 'Review this carefull');
});

test('createCustomProfileId generates unique slugs and distinguishes custom from built-in profiles', () => {
  const existing = { ...DEFAULT_PROFILES, custom_my_pack: {} };
  assert.equal(packSharing.createCustomProfileId('My Pack!', existing), 'custom_my_pack_2');
  assert.equal(packSharing.isCustomProfileId('general', DEFAULT_PROFILES), false);
  assert.equal(packSharing.isCustomProfileId('custom_my_pack', DEFAULT_PROFILES), true);
});

test('pack-sharing is packaged in Chrome bundle and wired into popup', () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const popupHtml = fs.readFileSync(path.join(root, 'popup.html'), 'utf8');

  assert.match(packageJson.scripts['pack:chrome'], /pack-sharing\.js/);
  assert.match(popupHtml, /<script src="pack-sharing\.js"><\/script>/);
  assert.match(popupHtml, /id="newPackBtn"/);
  assert.match(popupHtml, /id="sharePackBtn"/);
  assert.match(popupHtml, /id="importPackBtn"/);
  assert.match(popupHtml, /id="packDialog"/);
});

test('buildPackShareMessage appends an install link and stays em-dash free', () => {
  const installUrl = 'https://chromewebstore.google.com/detail/prompticon/abcdefghijklmnopabcdefghijklmnop';
  const msg = packSharing.buildPackShareMessage(DEFAULT_PROFILES.developer, installUrl);
  assert.ok(msg.endsWith(`Get Prompticon free: ${installUrl}`));
  assert.ok(!msg.includes('\u2014'));
  const decoded = packSharing.decodePack(msg);
  assert.equal(decoded.ok, true);
  assert.equal(decoded.pack.name, 'Developer');
});

test('exportBackupJson and sanitizeBackup round-trip packs and settings', () => {
  const settings = {
    activeProfile: 'developer',
    autoSend: true,
    toolbarFadeSeconds: 12,
    siteEnabled: { chatgpt: false },
    siteProfiles: { cursor: 'writing' },
    siteProfileMatch: true
  };
  const json = packSharing.exportBackupJson(DEFAULT_PROFILES, settings);
  const parsed = JSON.parse(json);
  assert.equal(parsed.kind, packSharing.BACKUP_KIND);
  assert.equal(parsed.v, packSharing.BACKUP_FORMAT_VERSION);

  const result = packSharing.sanitizeBackup(parsed);
  assert.equal(result.ok, true);
  assert.equal(result.backup.profiles.developer.quickReplies.length, DEFAULT_PROFILES.developer.quickReplies.length);
  assert.equal(result.backup.settings.autoSend, true);
  assert.equal(result.backup.settings.toolbarFadeSeconds, 12);
  assert.deepEqual(result.backup.settings.siteEnabled, { chatgpt: false });
  assert.deepEqual(result.backup.settings.siteProfiles, { cursor: 'writing' });
});

test('sanitizeBackup rejects foreign files, unsupported versions, and empty packs', () => {
  assert.equal(packSharing.sanitizeBackup(null).ok, false);
  assert.equal(packSharing.sanitizeBackup({ kind: 'other', v: 1, profiles: DEFAULT_PROFILES }).ok, false);
  assert.equal(packSharing.sanitizeBackup({ kind: packSharing.BACKUP_KIND, v: 99, profiles: DEFAULT_PROFILES }).ok, false);
  assert.equal(packSharing.sanitizeBackup({ kind: packSharing.BACKUP_KIND, v: 1, profiles: {} }).ok, false);
  assert.equal(packSharing.exportBackupJson({}), null);

  const raw = {
    kind: packSharing.BACKUP_KIND,
    v: 1,
    profiles: DEFAULT_PROFILES,
    settings: { autoSend: { nested: true }, evil: 'drop', toolbarFadeSeconds: 10, siteProfiles: { cursor: 'writing', 'bad key!': 'x' } }
  };
  const result = packSharing.sanitizeBackup(raw);
  assert.equal(result.ok, true);
  assert.equal(result.backup.settings.autoSend, undefined);
  assert.equal(result.backup.settings.evil, undefined);
  assert.equal(result.backup.settings.toolbarFadeSeconds, 10);
  assert.deepEqual(result.backup.settings.siteProfiles, { cursor: 'writing' });
});
