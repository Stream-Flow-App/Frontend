import React, { createContext, useContext, useReducer, useEffect, useState, useCallback } from 'react'
import * as playlistUtils from '../utils/playlistUtils'
import { fetchFavoritesAPI, toggleFavoriteAPI } from '../utils/apiUtils'
import { useAuth } from './AuthContext'
import * as queue from '../utils/queue'

const { createSongId, normalizeSong } = queue

// Action Types - Centralized for better maintenance
// eslint-disable-next-line react-refresh/only-export-components
export const MUSIC_ACTIONS = {
  // Playback control
  SET_PLAYING: 'SET_PLAYING',
  TOGGLE_PLAY: 'TOGGLE_PLAY',
  SET_VOLUME: 'SET_VOLUME',
  SET_TIME: 'SET_TIME',
  SET_DURATION: 'SET_DURATION',
  SET_SKIPPING: 'SET_SKIPPING',

  // Queue management
  PLAY_SONG: 'PLAY_SONG',
  PLAY_NOW: 'PLAY_NOW',
  PLAY_AT: 'PLAY_AT',
  PLAY_NEXT: 'PLAY_NEXT',
  PLAY_PREVIOUS: 'PLAY_PREVIOUS',
  ADD_TO_QUEUE: 'ADD_TO_QUEUE',
  ADD_NEXT: 'ADD_NEXT',
  REMOVE_FROM_QUEUE: 'REMOVE_FROM_QUEUE',
  CLEAR_QUEUE: 'CLEAR_QUEUE',
  MOVE_IN_QUEUE: 'MOVE_IN_QUEUE',
  RESUME: 'RESUME',

  // Shuffle & Repeat
  TOGGLE_SHUFFLE: 'TOGGLE_SHUFFLE',
  SET_SHUFFLE: 'SET_SHUFFLE',
  TOGGLE_REPEAT: 'TOGGLE_REPEAT',
  SET_REPEAT_MODE: 'SET_REPEAT_MODE',

  // Favorites
  ADD_TO_FAVORITES: 'ADD_TO_FAVORITES',
  REMOVE_FROM_FAVORITES: 'REMOVE_FROM_FAVORITES',
  SET_FAVORITES: 'SET_FAVORITES',

  // Uploads
  ADD_UPLOAD: 'ADD_UPLOAD',
  REMOVE_UPLOAD: 'REMOVE_UPLOAD',
  UPDATE_UPLOAD: 'UPDATE_UPLOAD',
  SET_UPLOADS: 'SET_UPLOADS',

  // Playlists
  SET_PLAYLISTS: 'SET_PLAYLISTS',
  CREATE_PLAYLIST: 'CREATE_PLAYLIST',
  DELETE_PLAYLIST: 'DELETE_PLAYLIST',
  UPDATE_PLAYLIST: 'UPDATE_PLAYLIST',
  ADD_SONG_TO_PLAYLIST: 'ADD_SONG_TO_PLAYLIST',
  REMOVE_SONG_FROM_PLAYLIST: 'REMOVE_SONG_FROM_PLAYLIST',

  // Modal State
  OPEN_PLAYLIST_MODAL: 'OPEN_PLAYLIST_MODAL',
  CLOSE_PLAYLIST_MODAL: 'CLOSE_PLAYLIST_MODAL',

  // State management
  LOAD_DATA: 'LOAD_DATA',
  RESET_STATE: 'RESET_STATE',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR'
}

// Initial state with better structure
const initialState = {
  // Playback state
  currentSong: null,
  isPlaying: false,
  volume: 0.6,
  currentTime: 0,
  duration: 0,
  isSkipping: false,

  // Queue state
  queue: [],
  queueIndex: -1,
  originalPlaylist: [],
  history: [],

  // Settings
  isShuffled: false,
  repeatMode: 'off', // 'off', 'all', 'one'

  // User data
  favorites: [],
  uploads: [],
  playlists: [],

  // UI state
  error: null,
  isInitialized: false,
  playlistModal: { isOpen: false, song: null }
}

// Action creators for better consistency
// eslint-disable-next-line react-refresh/only-export-components
export const createMusicAction = (type, payload) => ({ type, payload })

// Enhanced reducer with better error handling and state consistency
function musicReducer(state, action) {
  try {
    switch (action.type) {
      case MUSIC_ACTIONS.TOGGLE_PLAY:
        return {
          ...state,
          isPlaying: !state.isPlaying,
          error: null
        }

      case MUSIC_ACTIONS.SET_PLAYING:
        return {
          ...state,
          isPlaying: Boolean(action.payload),
          error: null
        }

      case MUSIC_ACTIONS.SET_VOLUME: {
        const newVolume = Math.max(0, Math.min(1, Number(action.payload) || 0))
        return {
          ...state,
          volume: newVolume,
          error: null
        }
      }

      case MUSIC_ACTIONS.SET_TIME: {
        const newTime = Math.max(0, Number(action.payload) || 0)
        return {
          ...state,
          currentTime: newTime,
          error: null
        }
      }

      case MUSIC_ACTIONS.SET_DURATION: {
        const newDuration = Number(action.payload)
        if (newDuration && newDuration !== Infinity && !isNaN(newDuration)) {
          return {
            ...state,
            duration: newDuration,
            error: null
          }
        }
        return state
      }

      case MUSIC_ACTIONS.SET_SKIPPING:
        return {
          ...state,
          isSkipping: Boolean(action.payload),
          error: null
        }

      case MUSIC_ACTIONS.PLAY_SONG:
        return queue.playFromList(state, action.payload)

      case MUSIC_ACTIONS.PLAY_NOW:
        return queue.playNow(state, action.payload)

      case MUSIC_ACTIONS.PLAY_AT:
        return queue.playAt(state, action.payload)

      case MUSIC_ACTIONS.PLAY_NEXT:
        return queue.playNext(state)

      case MUSIC_ACTIONS.PLAY_PREVIOUS:
        return queue.playPrevious(state)

      case MUSIC_ACTIONS.TOGGLE_SHUFFLE:
        return queue.toggleShuffle(state)

      case MUSIC_ACTIONS.TOGGLE_REPEAT:
        return queue.toggleRepeat(state)

      case MUSIC_ACTIONS.SET_REPEAT_MODE: {
        const validModes = ['off', 'all', 'one']
        const newMode = validModes.includes(action.payload) ? action.payload : 'off'
        return {
          ...state,
          repeatMode: newMode,
          error: null
        }
      }

      case MUSIC_ACTIONS.ADD_TO_QUEUE:
        return queue.addLast(state, action.payload)

      case MUSIC_ACTIONS.ADD_NEXT:
        return queue.addNext(state, action.payload)

      case MUSIC_ACTIONS.REMOVE_FROM_QUEUE:
        return queue.removeAt(state, action.payload)

      case MUSIC_ACTIONS.MOVE_IN_QUEUE:
        return queue.move(state, action.payload)

      case MUSIC_ACTIONS.CLEAR_QUEUE:
        return queue.clear(state)

      case MUSIC_ACTIONS.RESUME:
        return queue.resume(state, action.payload)

      case MUSIC_ACTIONS.ADD_TO_FAVORITES: {
        const songToAdd = action.payload
        if (!songToAdd) return { ...state, error: 'No song provided' }

        const normalizedSongToAdd = normalizeSong(songToAdd)
        const songId = createSongId(normalizedSongToAdd)

        // Don't add if already in favorites
        if (state.favorites.some(fav => createSongId(fav) === songId)) {
          return { ...state, error: 'Song already in favorites' }
        }

        return {
          ...state,
          favorites: [...state.favorites, normalizedSongToAdd],
          error: null
        }
      }

      case MUSIC_ACTIONS.REMOVE_FROM_FAVORITES:
        return {
          ...state,
          favorites: state.favorites.filter(song => createSongId(song) !== action.payload),
          error: null
        }

      case MUSIC_ACTIONS.SET_FAVORITES:
        return {
          ...state,
          favorites: Array.isArray(action.payload) ? action.payload.map(normalizeSong) : [],
          error: null
        }

      case MUSIC_ACTIONS.ADD_UPLOAD: {
        const songToAdd = action.payload
        if (!songToAdd) return { ...state, error: 'No song provided' }

        const normalizedSongToAdd = normalizeSong({ ...songToAdd, isUploaded: true })
        return {
          ...state,
          uploads: [...state.uploads, normalizedSongToAdd],
          error: null
        }
      }

      case MUSIC_ACTIONS.REMOVE_UPLOAD:
        return {
          ...state,
          uploads: state.uploads.filter(song => createSongId(song) !== action.payload),
          error: null
        }

      case MUSIC_ACTIONS.UPDATE_UPLOAD: {
        const { id, updates } = action.payload
        return {
          ...state,
          uploads: state.uploads.map(song =>
            createSongId(song) === id
              ? normalizeSong({ ...song, ...updates })
              : song
          ),
          error: null
        }
      }

      case MUSIC_ACTIONS.SET_UPLOADS:
        return {
          ...state,
          uploads: Array.isArray(action.payload) ? action.payload.map(song => normalizeSong({ ...song, isUploaded: true })) : [],
          error: null
        }

      case MUSIC_ACTIONS.SET_PLAYLISTS:
        return {
          ...state,
          playlists: Array.isArray(action.payload) ? action.payload : [],
          error: null
        }

      case MUSIC_ACTIONS.CREATE_PLAYLIST:
        return {
          ...state,
          playlists: [action.payload, ...state.playlists],
          error: null
        }

      case MUSIC_ACTIONS.DELETE_PLAYLIST:
        return {
          ...state,
          playlists: state.playlists.filter(playlist => (playlist.id || playlist._id) !== action.payload),
          error: null
        }

      case MUSIC_ACTIONS.UPDATE_PLAYLIST:
      case MUSIC_ACTIONS.ADD_SONG_TO_PLAYLIST:
      case MUSIC_ACTIONS.REMOVE_SONG_FROM_PLAYLIST: {
        const updatedPlaylist = action.payload;
        return {
          ...state,
          playlists: state.playlists.map(playlist =>
            (playlist.id || playlist._id) === (updatedPlaylist.id || updatedPlaylist._id) ? updatedPlaylist : playlist
          ),
          error: null
        }
      }
      
      case MUSIC_ACTIONS.OPEN_PLAYLIST_MODAL:
        return {
          ...state,
          playlistModal: { isOpen: true, song: action.payload },
          error: null
        }
        
      case MUSIC_ACTIONS.CLOSE_PLAYLIST_MODAL:
        return {
          ...state,
          playlistModal: { isOpen: false, song: null },
          error: null
        }

      case MUSIC_ACTIONS.LOAD_DATA: {
        const data = action.payload
        return {
          ...state,
          favorites: Array.isArray(data.favorites) ? data.favorites.map(normalizeSong) : state.favorites,
          uploads: Array.isArray(data.uploads) ? data.uploads.map(song => normalizeSong({ ...song, isUploaded: true })) : state.uploads,
          playlists: Array.isArray(data.playlists) ? data.playlists : state.playlists,
          volume: typeof data.volume === 'number' ? Math.max(0, Math.min(1, data.volume)) : state.volume,
          repeatMode: ['off', 'all', 'one'].includes(data.repeatMode) ? data.repeatMode : state.repeatMode,
          isInitialized: true,
          error: null
        }
      }

      case MUSIC_ACTIONS.SET_ERROR:
        return {
          ...state,
          error: action.payload
        }

      case MUSIC_ACTIONS.CLEAR_ERROR:
        return {
          ...state,
          error: null
        }

      case MUSIC_ACTIONS.RESET_STATE:
        return {
          ...initialState,
          isInitialized: true
        }

      default:
        console.warn(`Unknown action type: ${action.type}`)
        return state
    }
  } catch (error) {
    console.error('Music reducer error:', error)
    return {
      ...state,
      error: `Reducer error: ${error.message}`
    }
  }
}

// Context
const MusicContext = createContext()

// Enhanced provider with better patterns
export function MusicProvider({ children }) {
  const [state, dispatch] = useReducer(musicReducer, initialState)
  const [isInitialized, setIsInitialized] = useState(false)
  const { user } = useAuth()

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem("musicAppData")
      if (savedData) {
        const parsed = JSON.parse(savedData)
        dispatch(createMusicAction(MUSIC_ACTIONS.LOAD_DATA, parsed))
      }
    } catch (error) {
      console.error("Error loading data from localStorage:", error)
      dispatch(createMusicAction(MUSIC_ACTIONS.SET_ERROR, "Failed to load saved data"))
    } finally {
      setIsInitialized(true)
    }
  }, [])

  // Save data to localStorage when state changes
  useEffect(() => {
    if (!isInitialized) return

    try {
      const dataToSave = {
        favorites: state.favorites,
        uploads: state.uploads,
        playlists: state.playlists,
        volume: state.volume,
        repeatMode: state.repeatMode,
      }
      localStorage.setItem("musicAppData", JSON.stringify(dataToSave))
    } catch (error) {
      console.error("Error saving data to localStorage:", error)
      dispatch(createMusicAction(MUSIC_ACTIONS.SET_ERROR, "Failed to save data"))
    }
  }, [state.favorites, state.uploads, state.playlists, state.volume, state.repeatMode, isInitialized])

  // Action creators with error handling
  const playSong = useCallback((song, playlist = [], shouldShuffle = false) => {
    try {
      dispatch(createMusicAction(MUSIC_ACTIONS.PLAY_SONG, { song, playlist, shouldShuffle }))
    } catch (error) {
      console.error('Play song error:', error)
      dispatch(createMusicAction(MUSIC_ACTIONS.SET_ERROR, "Failed to play song"))
    }
  }, [])

  const playNext = useCallback(() => {
    if (state.isSkipping) return
    dispatch(createMusicAction(MUSIC_ACTIONS.SET_SKIPPING, true))
    dispatch(createMusicAction(MUSIC_ACTIONS.PLAY_NEXT))
  }, [state.isSkipping])

  const playPrevious = useCallback(() => {
    if (state.isSkipping) return
    dispatch(createMusicAction(MUSIC_ACTIONS.SET_SKIPPING, true))
    dispatch(createMusicAction(MUSIC_ACTIONS.PLAY_PREVIOUS))
  }, [state.isSkipping])

  const toggleShuffle = useCallback(() => {
    dispatch(createMusicAction(MUSIC_ACTIONS.TOGGLE_SHUFFLE))
  }, [])

  const toggleRepeat = useCallback(() => {
    dispatch(createMusicAction(MUSIC_ACTIONS.TOGGLE_REPEAT))
  }, [])

  const setRepeatMode = useCallback((mode) => {
    dispatch(createMusicAction(MUSIC_ACTIONS.SET_REPEAT_MODE, mode))
  }, [])

  const addToQueue = useCallback((song) => {
    dispatch(createMusicAction(MUSIC_ACTIONS.ADD_TO_QUEUE, song))
  }, [])

  const removeFromQueue = useCallback((index) => {
    dispatch(createMusicAction(MUSIC_ACTIONS.REMOVE_FROM_QUEUE, index))
  }, [])

  const clearQueue = useCallback(() => {
    dispatch(createMusicAction(MUSIC_ACTIONS.CLEAR_QUEUE))
  }, [])

  // Helper functions
  const hasNext = useCallback(() => queue.hasNextSong(state), [state])

  const hasPrevious = useCallback(() => {
    if (state.queue.length === 0 || state.queueIndex === -1) return false
    return state.queueIndex > 0 || state.repeatMode === 'all' || state.currentTime > 3
  }, [state.queue.length, state.queueIndex, state.repeatMode, state.currentTime])

  // Playlist functions
  const createPlaylist = useCallback(async (name, description = "", isPublic = false, audio = []) => {
    try {
      const response = await playlistUtils.createPlaylist({ name, description, isPublic, audio })
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.CREATE_PLAYLIST, response.playlist))
      }
      return response
    } catch (error) {
      console.error('Error creating playlist:', error)
      throw error
    }
  }, [])

  const deletePlaylist = useCallback(async (playlistId) => {
    try {
      const response = await playlistUtils.deletePlaylist(playlistId)
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.DELETE_PLAYLIST, playlistId))
      }
      return response
    } catch (error) {
      console.error('Error deleting playlist:', error)
      throw error
    }
  }, [])

  const updatePlaylist = useCallback(async (playlistId, updateData) => {
    try {
      const response = await playlistUtils.updatePlaylist(playlistId, updateData)
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.UPDATE_PLAYLIST, response.playlist))
      }
      return response
    } catch (error) {
      console.error('Error updating playlist:', error)
      throw error
    }
  }, [])

  const addSongToPlaylist = useCallback(async (playlistId, songId) => {
    try {
      const response = await playlistUtils.addSongToPlaylist(playlistId, songId)
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.ADD_SONG_TO_PLAYLIST, response.playlist))
      }
      return response
    } catch (error) {
      console.error('Error adding song to playlist:', error)
      throw error
    }
  }, [])

  const removeSongFromPlaylist = useCallback(async (playlistId, songId) => {
    try {
      const response = await playlistUtils.removeSongFromPlaylist(playlistId, songId)
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.REMOVE_SONG_FROM_PLAYLIST, response.playlist))
      }
      return response
    } catch (error) {
      console.error('Error removing song from playlist:', error)
      throw error
    }
  }, [])
  
  const fetchPlaylists = useCallback(async () => {
    try {
      const response = await playlistUtils.fetchUserPlaylists()
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.SET_PLAYLISTS, response.playlists))
      }
      return response
    } catch (error) {
      console.error('Error fetching playlists:', error)
      throw error
    }
  }, [])
  
  const fetchFavorites = useCallback(async () => {
    try {
      const response = await fetchFavoritesAPI()
      if (response.success) {
        dispatch(createMusicAction(MUSIC_ACTIONS.SET_FAVORITES, response.favorites))
      }
      return response
    } catch (error) {
      console.error('Error fetching favorites:', error)
      throw error
    }
  }, [])

  const handleToggleFavorite = useCallback(async (song) => {
    if (!song) return
    const songId = song.id || song._id
    
    // Optimistic update locally
    const isCurrentlyFavorite = state.favorites.some(fav => (fav.id || fav._id) === songId)
    if (isCurrentlyFavorite) {
      dispatch(createMusicAction(MUSIC_ACTIONS.REMOVE_FROM_FAVORITES, songId))
    } else {
      dispatch(createMusicAction(MUSIC_ACTIONS.ADD_TO_FAVORITES, song))
    }
    
    // Sync with API
    try {
      const response = await toggleFavoriteAPI(songId)
      if (!response.success) {
        // Revert on failure
        if (isCurrentlyFavorite) {
          dispatch(createMusicAction(MUSIC_ACTIONS.ADD_TO_FAVORITES, song))
        } else {
          dispatch(createMusicAction(MUSIC_ACTIONS.REMOVE_FROM_FAVORITES, songId))
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      // Revert on failure
      if (isCurrentlyFavorite) {
        dispatch(createMusicAction(MUSIC_ACTIONS.ADD_TO_FAVORITES, song))
      } else {
        dispatch(createMusicAction(MUSIC_ACTIONS.REMOVE_FROM_FAVORITES, songId))
      }
    }
  }, [state.favorites])

  // Sync user data when authentication state changes
  useEffect(() => {
    if (user) {
      fetchPlaylists()
      fetchFavorites()
    } else {
      // Clear user-specific data on logout
      dispatch(createMusicAction(MUSIC_ACTIONS.SET_PLAYLISTS, []))
      dispatch(createMusicAction(MUSIC_ACTIONS.SET_FAVORITES, []))
      dispatch(createMusicAction(MUSIC_ACTIONS.SET_UPLOADS, []))
    }
  }, [user, fetchPlaylists, fetchFavorites])
  
  const openPlaylistModal = useCallback((song) => {
    dispatch(createMusicAction(MUSIC_ACTIONS.OPEN_PLAYLIST_MODAL, song))
  }, [])

  const closePlaylistModal = useCallback(() => {
    dispatch(createMusicAction(MUSIC_ACTIONS.CLOSE_PLAYLIST_MODAL))
  }, [])

  // Error handling
  const clearError = useCallback(() => {
    dispatch(createMusicAction(MUSIC_ACTIONS.CLEAR_ERROR))
  }, [])

  const contextValue = {
    state,
    dispatch: useCallback((action) => {
      // Validate action structure
      if (!action || typeof action !== 'object' || !action.type) {
        console.error('Invalid action:', action)
        return
      }
      dispatch(action)
    }, []),

    // Enhanced playback controls
    playSong,
    playNext,
    playPrevious,
    toggleShuffle,
    toggleRepeat,
    setRepeatMode,

    // Queue management
    addToQueue,
    removeFromQueue,
    clearQueue,

    // Helper functions
    hasNext,
    hasPrevious,

    // Playlist functions
    createPlaylist,
    deletePlaylist,
    updatePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    // Playlist and favorites API actions
    fetchPlaylists,
    fetchFavorites,
    handleToggleFavorite,
    
    // UI Modals
    openPlaylistModal,
    closePlaylistModal,
    clearError,

    // Action creators for external use
    MUSIC_ACTIONS,
    createMusicAction
  }

  return <MusicContext.Provider value={contextValue}>{children}</MusicContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useMusic = () => {
  const context = useContext(MusicContext)
  if (!context) {
    throw new Error("useMusic must be used within MusicProvider")
  }
  return context
}