import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toSong } from '../src/api/shapes.js'
import { artistsOf, genresOf } from '../src/utils/browse.js'

const namesOf = (items) => items.map((item) => item.name)

test('each artist and genre is offered once, also when songs share them', () => {
  const songs = [
    toSong({ _id: '1', artists: ['Ida Crane', 'Tyler, The Baker'], genres: ['Trance', 'Dub'] }),
    toSong({ _id: '2', artists: ['Ida Crane'], genres: ['Dub'] }),
  ]
  assert.deepEqual(namesOf(artistsOf(songs)), ['all', 'Ida Crane', 'Tyler, The Baker'])
  assert.deepEqual(namesOf(genresOf(songs)), ['all', 'Dub', 'Trance'])
  assert.equal(songs[0].artist, 'Ida Crane, Tyler, The Baker')
  assert.equal(songs[0].genre, 'Trance, Dub')
})

test('a song from before the lists still shows its names', () => {
  const song = toSong({ _id: '1', singer: 'Ida Crane', genre: 'Dub' })
  assert.deepEqual([song.artists, song.genres], [['Ida Crane'], ['Dub']])
  assert.equal(toSong({ _id: '2' }).artist, 'Unknown Artist')
})
