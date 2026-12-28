import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as q from '../src/utils/queue.js'

const song = (n) => ({ id: `s${n}`, title: `Song ${n}` })
const list = [1, 2, 3, 4, 5].map(song)
const empty = { currentSong: null, isPlaying: false, currentTime: 0, duration: 0, isSkipping: false, queue: [], queueIndex: -1, originalPlaylist: [], history: [], isShuffled: false, repeatMode: 'off', error: null }
const ids = (songs) => songs.map((s) => s.id).join(' ')
const playing = (n, extra) => ({ ...q.playFromList(empty, { song: song(n), playlist: list }), ...extra })
/** The two rules every step has to keep. */
const ok = (state) => {
  assert.equal(new Set(state.queue.map((s) => s.id)).size, state.queue.length, 'a song is in the queue twice')
  assert.equal(state.queue[state.queueIndex]?.id, state.currentSong?.id, 'the index is not at the current song')
  assert.equal(ids([...state.queue].sort((a, b) => a.id.localeCompare(b.id))), ids([...state.originalPlaylist].sort((a, b) => a.id.localeCompare(b.id))))
  return state
}

test('next works after reopening the site', () => {
  const state = ok(q.resume(empty, { song: song(2), queue: list, currentTime: 40 }))
  assert.equal(state.currentTime, 40)
  assert.equal(state.isPlaying, false)
  assert.equal(q.hasNextSong(state), true)
  assert.equal(ok(q.playNext(state)).currentSong.id, 's3')
})

test('shuffle works after reopening the site', () => {
  const state = ok(q.toggleShuffle(q.resume(empty, { song: song(2), queue: list })))
  assert.equal(state.queue.length, 5)
  assert.equal(state.currentSong.id, 's2')
})

test('a shuffled queue comes back shuffled and can be put in order again', () => {
  const state = ok(q.resume(empty, { song: song(3), queue: [3, 5, 1, 2, 4].map(song), originalIds: list.map((s) => s.id), isShuffled: true }))
  assert.equal(ids(state.queue), 's3 s5 s1 s2 s4')
  assert.equal(ids(ok(q.toggleShuffle(state)).queue), 's1 s2 s3 s4 s5')
})

test('a queue saved by the earlier website, with repeats or without its song, is repaired', () => {
  assert.equal(ids(ok(q.resume(empty, { song: song(1), queue: [1, 2, 3, 2, 1, 3, 2].map(song) })).queue), 's1 s2 s3')
  assert.equal(ids(ok(q.resume(empty, { song: song(9), queue: [1, 2].map(song) })).queue), 's9 s1 s2')
  assert.equal(ok(q.resume(playing(1), {})).currentSong, null)
})

test('playing from another list starts at the right song', () => {
  const other = q.playFromList(empty, { song: song(14), playlist: [11, 12, 13, 14, 15].map(song) })
  const state = ok(q.playFromList(other, { song: list[0], playlist: list }))
  assert.equal(ok(q.playNext(state)).currentSong.id, 's2')
})

test('a song from the search plays without losing the queue', () => {
  const state = ok(q.playNow(playing(2), song(9)))
  assert.equal(state.currentSong.id, 's9')
  assert.equal(ids(state.queue), 's1 s2 s9 s3 s4 s5')
  assert.equal(ok(q.playNow(empty, song(9))).isPlaying, true)
  assert.equal(ok(q.playNow(playing(2), song(4))).queueIndex, 3)
})

test('removing the current song moves to the one after it and skips nothing', () => {
  const state = ok(q.removeAt(playing(2), 1))
  assert.equal(state.currentSong.id, 's3')
  assert.equal(state.isPlaying, true)
  assert.equal(ok(q.playNext(state)).currentSong.id, 's4')
  assert.equal(ok(q.removeAt(playing(5), 4)).isPlaying, false)
  assert.equal(ok(q.removeAt(q.playFromList(empty, { song: song(1) }), 0)).currentSong, null)
})

test('removing a song before or after the current one changes nothing else', () => {
  for (const index of [0, 4]) assert.equal(ok(q.removeAt(playing(3), index)).currentSong.id, 's3')
})

test('an added song is still there after turning shuffle on and off', () => {
  const state = ok(q.toggleShuffle(ok(q.toggleShuffle(q.addLast(playing(2), song(9))))))
  assert.equal(ids(state.queue), 's1 s2 s3 s4 s5 s9')
  assert.equal(ids(ok(q.toggleShuffle(q.addLast(q.toggleShuffle(playing(2)), song(9)))).queue), 's1 s2 s3 s4 s5 s9')
})

test('play next puts the song after the current one, also when it is last or already waiting', () => {
  assert.equal(ids(ok(q.addNext(playing(5), song(9))).queue), 's1 s2 s3 s4 s5 s9')
  assert.equal(ids(ok(q.addNext(playing(2), song(5))).queue), 's1 s2 s5 s3 s4')
  assert.equal(ids(ok(q.addNext(playing(4), song(1))).queue), 's2 s3 s4 s1 s5')
  assert.equal(ok(q.addNext(empty, song(1))).currentSong.id, 's1')
})

test('moving a song keeps the current one playing', () => {
  const state = ok(q.move(playing(2), { from: 4, to: 0 }))
  assert.equal(ids(state.queue), 's5 s1 s2 s3 s4')
  assert.equal(state.queueIndex, 2)
  assert.equal(ids(ok(q.move(playing(2), { from: 2, to: 4 })).queue), 's1 s2 s4 s5 s3')
})

test('clearing keeps the song that is playing', () => {
  const state = ok(q.clear(playing(2)))
  assert.equal(ids(state.queue), 's2')
  assert.equal(state.isPlaying, true)
  assert.equal(q.hasNextSong(state), false)
})

test('shuffle goes on forever, plays everything each round, and never repeats a song straight away', () => {
  let state = q.toggleShuffle(playing(1))
  for (let round = 0; round < 50; round++) {
    const heard = [state.currentSong.id]
    while (heard.length < 5) { state = ok(q.playNext(state)); heard.push(state.currentSong.id) }
    assert.equal(new Set(heard).size, 5)
    const last = state.currentSong.id
    state = ok(q.playNext(state))
    assert.notEqual(state.currentSong.id, last)
  }
})

test('the end of the list stops, or starts over with repeat', () => {
  assert.equal(q.hasNextSong(playing(5)), false)
  assert.equal(q.playNext(playing(5)).currentSong.id, 's5')
  assert.equal(ok(q.playNext(playing(5, { repeatMode: 'all' }))).currentSong.id, 's1')
  assert.equal(ok(q.playPrevious(playing(1, { repeatMode: 'all' }))).currentSong.id, 's5')
})

test('repeat and shuffle exclude each other', () => {
  const state = ok(q.toggleRepeat(q.toggleShuffle(playing(3))))
  assert.equal(state.isShuffled, false)
  assert.equal(ids(state.queue), 's1 s2 s3 s4 s5')
  assert.equal(q.toggleShuffle(playing(3, { repeatMode: 'one' })).repeatMode, 'off')
})

test('previous starts the song again after 3 seconds', () => {
  assert.equal(q.playPrevious(playing(3, { currentTime: 10 })).currentTime, 0)
  assert.equal(ok(q.playPrevious(playing(3, { currentTime: 1 }))).currentSong.id, 's2')
})

test('hundreds of random steps keep the queue sound', () => {
  let state = empty
  const n = (max) => Math.floor(Math.random() * max)
  const steps = [(s) => q.playNext(s), (s) => q.playPrevious(s), (s) => q.toggleShuffle(s), (s) => q.toggleRepeat(s), (s) => q.addLast(s, song(n(12))), (s) => q.addNext(s, song(n(12))), (s) => q.playNow(s, song(n(12))), (s) => q.removeAt(s, n(8)), (s) => q.move(s, { from: n(8), to: n(8) }), (s) => q.playAt(s, n(8)), (s) => (n(20) ? s : q.clear(s)), (s) => (n(20) ? s : q.playFromList(s, { song: song(n(5) + 1), playlist: list }))]
  for (let i = 0; i < 20000; i++) state = ok(steps[n(steps.length)](state))
})
