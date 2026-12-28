import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isOwnedBy, savedCopyOf, descriptionOf, reasonOf, loadAllPages } from '../src/utils/libraryUtils.js'

test('an owner is recognised by id, or by username when the id is missing', () => {
  const list = { owner: { _id: 'u1', username: 'sam' } }
  assert.equal(isOwnedBy(list, { id: 'u1' }), true)
  assert.equal(isOwnedBy(list, { _id: 'u1' }), true)
  assert.equal(isOwnedBy(list, { username: 'sam' }), true)
  assert.equal(isOwnedBy({ owner: 'u1' }, { id: 'u1' }), true)
  assert.equal(isOwnedBy(list, { id: 'u2', username: 'kim' }), false)
})

test('nobody owns a list when something is unknown', () => {
  assert.equal(isOwnedBy({ owner: { _id: 'u1' } }, {}), false)
  assert.equal(isOwnedBy({ owner: {} }, {}), false)
  assert.equal(isOwnedBy({}, { id: undefined }), false)
  assert.equal(isOwnedBy({ owner: 'u1' }, null), false)
})

test('a playlist is never mistaken for a saved copy of itself', () => {
  const playlists = [{ _id: 'p1', originalId: null }, { _id: 'p2', originalId: 'a1' }]
  assert.equal(savedCopyOf('p1', playlists), undefined)
  assert.equal(savedCopyOf('a1', playlists)._id, 'p2')
  assert.equal(savedCopyOf('a1', undefined), undefined)
})

test('the placeholder description is not shown', () => {
  assert.equal(descriptionOf({ description: 'No Description' }), '')
  assert.equal(descriptionOf({ description: 'Hi' }), 'Hi')
  assert.equal(descriptionOf(null), '')
})

test('the message of the server comes first', () => {
  assert.equal(reasonOf({ response: { data: { message: 'Too long' } } }, 'Failed'), 'Too long')
  assert.equal(reasonOf(new Error('x'), 'Failed'), 'Failed')
})

test('every page is loaded, and nothing twice', async () => {
  const all = Array.from({ length: 7 }, (_, i) => ({ _id: `p${i}` }))
  const asked = []
  const load = async (page) => { asked.push(page); return { success: true, totalCount: 7, playlists: all.slice(Math.max(0, (page - 1) * 3 - 1), page * 3) } }
  const res = await loadAllPages(load, 3)
  assert.deepEqual(asked, [1, 2, 3])
  assert.deepEqual(res.playlists.map((p) => p._id), all.map((p) => p._id))
  assert.equal(res.success, true)
  assert.deepEqual((await loadAllPages(async () => ({ totalCount: 0, playlists: [] }), 3)).playlists, [])
})
