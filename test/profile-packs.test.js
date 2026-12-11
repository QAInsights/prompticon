const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const packs = require('../profile-packs.js');

test('curated profile packs include every requested audience with complete reply sets', () => {
  assert.deepEqual(packs.PROFILE_ORDER, [
    'general', 'developer', 'writing', 'student', 'support', 'recruiter', 'sales',
    'codereview', 'interview', 'language', 'email', 'quiz'
  ]);

  ['developer', 'writing', 'student', 'support', 'recruiter', 'sales', 'codereview', 'interview', 'language', 'email'].forEach((id) => {
    assert.ok(packs.DEFAULT_PROFILES[id], `${id} profile is available`);
    assert.equal(packs.DEFAULT_PROFILES[id].quickReplies.length, 6, `${id} has six curated replies`);
  });
});

test('profile picker replaces the fixed tab strip in the popup editor', () => {
  const popupHtml = fs.readFileSync(path.join(__dirname, '..', 'popup.html'), 'utf8');

  assert.match(popupHtml, /<select class="profile-select" id="profileSelect" name="profile"><\/select>/);
  assert.doesNotMatch(popupHtml, /class="profile-tabs"/);
  assert.doesNotMatch(popupHtml, /\.profile-tabs\s*\{/);
});

test('moveReply reorders replies immutably and rejects invalid indexes', () => {
  const replies = [{ label: 'A' }, { label: 'B' }, { label: 'C' }];
  assert.deepEqual(packs.moveReply(replies, 2, 0).map((r) => r.label), ['C', 'A', 'B']);
  assert.deepEqual(packs.moveReply(replies, 0, 2).map((r) => r.label), ['B', 'C', 'A']);
  assert.deepEqual(replies.map((r) => r.label), ['A', 'B', 'C']);
  assert.deepEqual(packs.moveReply(replies, 1, 1).map((r) => r.label), ['A', 'B', 'C']);
  assert.equal(packs.moveReply(replies, -1, 0), null);
  assert.equal(packs.moveReply(replies, 0, 3), null);
  assert.equal(packs.moveReply(replies, 0.5, 1), null);
  assert.equal(packs.moveReply(null, 0, 1), null);
});
