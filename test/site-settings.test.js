const test = require('node:test');
const assert = require('node:assert/strict');
const siteSettings = require('../site-settings.js');
const content = require('../content.js');

test('SUPPORTED_SITES exposes unique settings for every supported provider', () => {
  const ids = siteSettings.SUPPORTED_SITES.map((site) => site.id);
  assert.equal(ids.length, 27);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(siteSettings.SUPPORTED_SITES.every((site) => site.id && site.name));
  assert.deepEqual(ids, content.PROVIDERS.map((provider) => provider.id));
});

test('normalizeSiteEnabled defaults sites to enabled and preserves explicit choices', () => {
  const normalized = siteSettings.normalizeSiteEnabled({ grok: false, deepseek: true });

  assert.equal(normalized.grok, false);
  assert.equal(normalized.deepseek, true);
  assert.equal(normalized.chatgpt, true);
  assert.deepEqual(Object.keys(normalized), siteSettings.SUPPORTED_SITES.map((site) => site.id));
});

test('isToolbarEnabled combines the global switch with a site override', () => {
  assert.equal(siteSettings.isToolbarEnabled(true, { grok: false }, 'grok'), false);
  assert.equal(siteSettings.isToolbarEnabled(true, { copilot: false }, 'copilot'), false);
  assert.equal(siteSettings.isToolbarEnabled(true, { grok: false }, 'chatgpt'), true);
  assert.equal(siteSettings.isToolbarEnabled(false, { chatgpt: true }, 'chatgpt'), false);
  assert.equal(siteSettings.isToolbarEnabled(true, {}, null), true);
});

test('toolbar placements have a stable default and reject unknown values', () => {
  assert.equal(siteSettings.DEFAULT_TOOLBAR_PLACEMENT, 'composer-edge');
  assert.deepEqual(siteSettings.TOOLBAR_PLACEMENTS, [
    'composer-edge',
    'composer-right',
    'above-composer',
    'below-composer',
    'side-rail',
    'side-rail-left',
    'side-rail-right'
  ]);
  assert.equal(siteSettings.normalizeToolbarPlacement('side-rail'), 'side-rail');
  assert.equal(siteSettings.normalizeToolbarPlacement('side-rail-left'), 'side-rail-left');
  assert.equal(siteSettings.normalizeToolbarPlacement('side-rail-right'), 'side-rail-right');
  assert.equal(siteSettings.normalizeToolbarPlacement('below-composer'), 'below-composer');
  assert.equal(siteSettings.normalizeToolbarPlacement('unexpected'), 'composer-edge');
  assert.equal(siteSettings.normalizeToolbarPlacement(undefined), 'composer-edge');
});

test('getDefaultProfileForSite maps coding sites to Developer and NotebookLM to Student', () => {
  assert.equal(siteSettings.getDefaultProfileForSite('cursor'), 'developer');
  assert.equal(siteSettings.getDefaultProfileForSite('v0'), 'developer');
  assert.equal(siteSettings.getDefaultProfileForSite('notebooklm'), 'student');
  assert.equal(siteSettings.getDefaultProfileForSite('chatgpt'), null);
  assert.equal(siteSettings.getDefaultProfileForSite(null), null);
});

test('resolveActiveProfile prefers manual per-site choices, then site defaults, then the global pick', () => {
  const profiles = { general: {}, developer: {}, writing: {}, student: {} };
  assert.equal(
    siteSettings.resolveActiveProfile({ siteId: 'cursor', activeProfile: 'general', siteProfileMatch: true, profiles }),
    'developer'
  );
  assert.equal(
    siteSettings.resolveActiveProfile({ siteId: 'cursor', activeProfile: 'general', siteProfiles: { cursor: 'writing' }, siteProfileMatch: true, profiles }),
    'writing'
  );
  assert.equal(
    siteSettings.resolveActiveProfile({ siteId: 'cursor', activeProfile: 'writing', siteProfileMatch: false, profiles }),
    'writing'
  );
  assert.equal(
    siteSettings.resolveActiveProfile({ siteId: 'chatgpt', activeProfile: 'student', siteProfileMatch: true, profiles }),
    'student'
  );
  assert.equal(
    siteSettings.resolveActiveProfile({ siteId: 'cursor', activeProfile: 'missing', siteProfileMatch: false, profiles }),
    'general'
  );
  assert.equal(
    siteSettings.resolveActiveProfile({ siteId: 'cursor', activeProfile: 'general', siteProfiles: { cursor: 'deleted_pack' }, siteProfileMatch: true, profiles }),
    'developer'
  );
});
