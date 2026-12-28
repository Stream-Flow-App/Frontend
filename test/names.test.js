import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toSong } from '../src/api/shapes.js'
import { artistChoices, genreChoices } from '../src/utils/browse.js'

const namesOf = (items) => items.map((item) => item.name)

test('the choices start with all and follow the alphabet', () => {
  const genres = genreChoices([{ name: 'Trance' }, { name: 'Dub' }], 'all')
  const artists = artistChoices([{ name: 'Tyler, The Baker', image: 'https://x.test/t.jpg' }, { name: 'Ida Crane', image: null }], 'Ida Crane')
  assert.deepEqual(namesOf(genres), ['all', 'Dub', 'Trance'])
  assert.deepEqual(namesOf(artists), ['all', 'Ida Crane', 'Tyler, The Baker'])
  assert.equal(artists[2].image, 'https://x.test/t.jpg')
  assert.equal(artists[1].image, artists[0].image)
})

test('a chosen name stays on the list when no song is left for it', () => {
  assert.deepEqual(namesOf(genreChoices([{ name: 'Dub' }], 'Trance')), ['all', 'Dub', 'Trance'])
  assert.deepEqual(namesOf(genreChoices([], 'all')), ['all'])
})

test('a song shows all its names', () => {
  const song = toSong({ _id: '1', artists: ['Ida Crane', 'Tyler, The Baker'], genres: ['Trance', 'Dub'] })
  assert.deepEqual([song.artist, song.genre], ['Ida Crane, Tyler, The Baker', 'Trance, Dub'])
})

test('a song from before the lists still shows its names', () => {
  const song = toSong({ _id: '1', singer: 'Ida Crane', genre: 'Dub' })
  assert.deepEqual([song.artists, song.genres], [['Ida Crane'], ['Dub']])
  assert.equal(toSong({ _id: '2' }).artist, 'Unknown Artist')
})
