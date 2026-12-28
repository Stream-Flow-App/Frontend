import { idOf, isSame } from '../utils/idOf.js'
import * as queue from '../utils/queue.js'

export const initialState = {
  // The player
  currentSong: null,
  isPlaying: false,
  volume: 0.6,
  currentTime: 0,
  duration: 0,
  queue: [],
  queueIndex: -1,
  originalPlaylist: [], // the order before it was shuffled
  isShuffled: false,
  repeatMode: 'off', // 'off', 'all' or 'one'
  // The library of the person who is signed in
  favorites: [],
  uploads: [],
  playlists: [],
  songToAdd: null, // the song that waits for a playlist to be chosen
}

const without = (list, id) => list.filter((item) => idOf(item) !== id)
const asUpload = (song) => queue.normalizeSong({ ...song, isUploaded: true })

/** One small function for each action: (state, payload) => next state. */
const ACTIONS = {
  // The player
  TOGGLE_PLAY: (state) => ({ ...state, isPlaying: !state.isPlaying }),
  SET_PLAYING: (state, isPlaying) => ({ ...state, isPlaying }),
  SET_VOLUME: (state, volume) => ({ ...state, volume: Math.max(0, Math.min(1, volume)) }),
  SET_TIME: (state, currentTime) => ({ ...state, currentTime }),
  SET_DURATION: (state, duration) => (Number.isFinite(duration) && duration > 0 ? { ...state, duration } : state),
  TOGGLE_SHUFFLE: queue.toggleShuffle,
  TOGGLE_REPEAT: queue.toggleRepeat,

  // The queue
  PLAY_SONG: queue.playFromList,
  PLAY_NOW: queue.playNow,
  PLAY_AT: queue.playAt,
  PLAY_NEXT: queue.playNext,
  PLAY_PREVIOUS: queue.playPrevious,
  ADD_TO_QUEUE: queue.addLast,
  ADD_NEXT: queue.addNext,
  REMOVE_FROM_QUEUE: queue.removeAt,
  MOVE_IN_QUEUE: queue.move,
  CLEAR_QUEUE: queue.clear,
  RESUME: queue.resume,

  // The library
  SET_LIBRARY: (state, { favorites = [], playlists = [], uploads = [] }) => ({ ...state, favorites, playlists, uploads }),
  SET_FAVORITES: (state, favorites) => ({ ...state, favorites }),
  ADD_TO_FAVORITES: (state, song) => ({ ...state, favorites: [...without(state.favorites, idOf(song)), queue.normalizeSong(song)] }),
  REMOVE_FROM_FAVORITES: (state, id) => ({ ...state, favorites: without(state.favorites, id) }),

  SET_UPLOADS: (state, songs) => ({ ...state, uploads: songs.map(asUpload) }),

  SET_PLAYLISTS: (state, playlists) => ({ ...state, playlists }),
  ADD_PLAYLIST: (state, playlist) => ({ ...state, playlists: [playlist, ...state.playlists] }),
  REPLACE_PLAYLIST: (state, playlist) => ({ ...state, playlists: state.playlists.map((old) => (isSame(old, playlist) ? playlist : old)) }),
  REMOVE_PLAYLIST: (state, id) => ({ ...state, playlists: without(state.playlists, id) }),
  CHOOSE_PLAYLIST_FOR: (state, songToAdd) => ({ ...state, songToAdd }),

  /** A song was deleted: nothing may still show or play it. */
  FORGET_SONG: (state, id) => {
    const next = { ...state, favorites: without(state.favorites, id), uploads: without(state.uploads, id) }
    const place = queue.findSongIndex(state.queue, id)
    return place === -1 ? next : queue.removeAt(next, place)
  },
}

export const musicReducer = (state, { type, payload }) => {
  if (!ACTIONS[type]) throw new Error(`Unknown music action: ${type}`)
  return ACTIONS[type](state, payload)
}
