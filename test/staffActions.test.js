import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeAction } from '../src/utils/staffActions.js';

const line = (action) => {
  const { who, did, target, extra, reason } = describeAction({ staff: 'sara', targetName: 'omar', ...action });
  return [who, did, target, extra, reason].filter(Boolean).join(' | ');
};

test('says who did what, for how long and why', () => {
  assert.equal(line({ action: 'ban_user', details: { hours: 24 } }), 'sara | banned | omar | for 1 day');
  assert.equal(line({ action: 'ban_user', details: { hours: 5 } }), 'sara | banned | omar | for 5 hours');
  assert.equal(line({ action: 'ban_user', details: { hours: 'forever' } }), 'sara | banned | omar | forever');
  assert.equal(line({ action: 'change_role', details: { from: 'user', to: 'artist' } }), 'sara | changed the role of | omar | from user to artist');
  assert.equal(line({ action: 'edit_user', details: { changed: ['name', 'password'] } }), 'sara | edited the account of | omar | changed: name, password');
  assert.equal(line({ action: 'delete_song', details: { reason: 'Copyright' } }), 'sara | deleted the song | omar | Copyright');
});

test('an unknown action or a deleted account still reads as a sentence', () => {
  assert.equal(line({ staff: null, action: 'moved_song' }), 'A deleted account | moved song | omar');
});
