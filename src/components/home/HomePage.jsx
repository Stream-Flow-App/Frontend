import { smallImage } from "../../utils/smallImage"
import { useEffect, useState, useRef, useCallback } from "react"
import { useDebounce } from "../../hooks/useDebounce"
import { useDragScroll } from "../../hooks/useDragScroll"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { PuffLoader } from 'react-spinners'
import SongCard from "../songCard/SongCard.jsx"
import PlaylistCard from "../playlist/PlaylistCard.jsx"
import SongCardSkeleton from "../common/SongCardSkeleton.jsx"
import { ToastContainer, useToast } from "../common/Toast"
import {
  fetchSongsWithRetry,
  getUniqueGenres,
  getUniqueArtists,
  fetchPublicPlaylistsAPI,
  fetchPublicAlbumsAPI
} from "../../utils/apiUtils.js"
import HeroSection from "./HeroSection.jsx"
import AuthenticationModals from "../authentication/AuthenticationModals.jsx"



// A row that scrolls sideways. The arrows only show when there is something to scroll to.
const ScrollRow = ({ step = 300, className = '', children }) => {
  const { ref: scrollRef } = useDragScroll()
  const [ends, setEnds] = useState({ left: false, right: false })

  const look = useCallback(() => {
    const el = scrollRef.current
    if (el) setEnds({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
  }, [scrollRef])

  useEffect(() => {
    look()
    window.addEventListener('resize', look)
    return () => window.removeEventListener('resize', look)
  }, [look, children])

  const arrow = 'absolute z-10 w-10 h-10 hidden sm:flex items-center justify-center bg-white dark:bg-gray-700 border border-gray-200 dark:border-white/10 rounded-full shadow-lg hover:scale-110 transition-transform'

  return (
    <div className="relative flex items-center w-full">
      {ends.left && (
        <button aria-label="Scroll left" onClick={() => scrollRef.current?.scrollBy({ left: -step, behavior: 'smooth' })} className={`${arrow} left-1`}>
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      <div ref={scrollRef} onScroll={look} className={`flex overflow-x-auto scrollbar-hide -mx-1 px-1 py-1 w-full cursor-grab active:cursor-grabbing ${className}`}>
        {children}
      </div>
      {ends.right && (
        <button aria-label="Scroll right" onClick={() => scrollRef.current?.scrollBy({ left: step, behavior: 'smooth' })} className={`${arrow} right-1`}>
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  )
}

const ScrollableTabs = ({ items, selected, onSelect }) => (
  <ScrollRow step={200} className="gap-2">
    {items.map(item => (
      <button
        key={item}
        onClick={() => onSelect(item)}
        className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition-colors flex-shrink-0 ${
          selected === item
            ? 'bg-purple-600 text-white'
            : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
        }`}
      >
        {item === 'all' ? 'All' : item.charAt(0).toUpperCase() + item.slice(1)}
      </button>
    ))}
  </ScrollRow>
)

const ImageCardsScroll = ({ items, selected, onSelect, type }) => (
  <ScrollRow className="gap-4">
    {items.map(item => {
      const isSelected = selected === item.name;
      const isCircle = type === 'artist';
      return (
        <button
          key={item.name}
          onClick={() => onSelect(item.name)}
          className={`relative flex-shrink-0 group overflow-hidden ${
            isCircle ? 'w-24 h-24 sm:w-28 sm:h-28 rounded-full' : 'w-32 h-20 sm:w-44 sm:h-24 rounded-2xl'
          } ${isSelected ? 'ring-2 ring-purple-600 ring-offset-2 ring-offset-gray-50 dark:ring-offset-gray-900' : ''}`}
        >
          <img src={smallImage(item.image, 480)} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className={`absolute inset-0 transition-colors duration-300 ${isSelected ? 'bg-black/30' : 'bg-black/50 group-hover:bg-black/30'}`}></div>
          <div className="absolute inset-0 flex items-center justify-center p-2">
            <span className={`text-white font-bold text-center drop-shadow-lg ${isCircle ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'}`}>
              {item.name === 'all' ? 'All' : item.name}
            </span>
          </div>
        </button>
      )
    })}
  </ScrollRow>
)

export default function HomePage() {
  const [songs, setSongs] = useState([])
  const [publicPlaylists, setPublicPlaylists] = useState([])
  const [publicAlbums, setPublicAlbums] = useState([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [selectedGenre, setSelectedGenre] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [availableGenres, setAvailableGenres] = useState([{name: 'all', image: ''}])
  
  const [selectedArtist, setSelectedArtist] = useState('all')
  const [availableArtists, setAvailableArtists] = useState([{name: 'all', image: ''}])
  
  // Authentication modal state
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState("signin")

  const {
    toasts,
    removeToast,
    showErrorToast,
    showWelcomeToast,
    showRegistrationToast,
    showAuthToast
  } = useToast(4)

  const CATEGORIES = ['all', 'song', 'podcast', 'audiobook']

  const handleAuthRequired = (mode = 'signin') => {
    setAuthMode(mode)
    setShowAuthModal(true)
  }

  const handleAuthSuccess = (userData, isRegistration = false) => {
    if (isRegistration) showRegistrationToast(userData?.username || userData?.name || 'User')
    else showWelcomeToast(userData?.username || userData?.name || 'User')
  }

  const initialLoad = useCallback(async (category, genre, artist) => {
    try {
      setLoading(true);
      setError(null);
      setPage(1);
      
      const results = await fetchSongsWithRetry(3, 1000, { page: 1, limit: 50, genre, category, artist });
      setSongs(results.songs || []);
      setHasMore(1 < results.totalPages);
      
      // Update available filters dynamically
      const newGenres = getUniqueGenres(results.songs || []);
      setAvailableGenres(newGenres);
      
      const newArtists = getUniqueArtists(results.songs || []);
      setAvailableArtists(newArtists);
      
      const pPlaylists = await fetchPublicPlaylistsAPI();
      setPublicPlaylists(pPlaylists);
      
      const pAlbums = await fetchPublicAlbumsAPI();
      setPublicAlbums(pAlbums);
      
    } catch (err) {
      console.error(err);
      setError('Failed to load songs');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMoreRef.current) return;

    try {
      setLoading(true);
      const nextPage = page + 1;
      setPage(nextPage);

      const results = await fetchSongsWithRetry(3, 1000, { page: nextPage, limit: 50, genre: selectedGenre, category: selectedCategory, artist: selectedArtist });
      setSongs(prev => {
        const newSongs = results.songs.filter(s => !prev.some(p => (p.id || p._id) === (s.id || s._id)));
        return [...prev, ...newSongs];
      });
      setHasMore(nextPage < results.totalPages);
      
      // Dynamically append new genres and artists
      const newGenres = getUniqueGenres(results.songs);
      setAvailableGenres(prev => {
        const unique = new Map(prev.map(item => [item.name, item]));
        newGenres.forEach(item => unique.set(item.name, item));
        return Array.from(unique.values());
      });
      
      const newArtists = getUniqueArtists(results.songs);
      setAvailableArtists(prev => {
        const unique = new Map(prev.map(item => [item.name, item]));
        newArtists.forEach(item => unique.set(item.name, item));
        return Array.from(unique.values());
      });
    } catch (err) {
      console.error(err);
      showErrorToast('Failed to load more');
    } finally {
      setLoading(false);
    }
  }, [page, selectedGenre, selectedCategory, selectedArtist, showErrorToast]);

  // Use refs to prevent recreating IntersectionObserver unnecessarily
  const loadingRef = useRef(loading);
  const hasMoreRef = useRef(hasMore);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    hasMoreRef.current = hasMore;
  }, [hasMore]);

  const observer = useRef()
  const lastElementRef = useCallback(node => {
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMoreRef.current && !loadingRef.current) {
        loadMore()
      }
    })
    if (node) observer.current.observe(node)
  }, [loadMore])

  useEffect(() => {
    initialLoad(selectedCategory, selectedGenre, selectedArtist)
  }, [selectedGenre, selectedCategory, selectedArtist, initialLoad]);

  const handleRetry = () => {
    initialLoad(selectedCategory, selectedGenre, selectedArtist);
  }

  const handleStartListening = () => {
    const contentElement = document.getElementById('music-content')
    if (contentElement) contentElement.scrollIntoView({ behavior: 'smooth' })
  }

  // Loading state (initial)
  if (loading && page === 1) {
    return (
      <>
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
          <HeroSection onStartListening={handleStartListening} />
          <div className="py-4">
            <div className="flex justify-between mb-6">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse"></div>
            </div>
            <div className="tiles">
              {Array.from({ length: 10 }).map((_, i) => <SongCardSkeleton key={i} />)}
            </div>
          </div>
        </div>
      </>
    )
  }

  // Error state
  if (error && songs.length === 0) {
    return (
      <>
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
          <HeroSection />
          <div className="flex flex-col items-center justify-center py-16 px-4">
                        <h2 className="text-2xl font-bold mb-2">Oops! Something went wrong</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <div className="flex gap-4">
              <button onClick={handleRetry} className="bg-purple-600 text-white px-6 py-3 rounded-full font-semibold">Try Again</button>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="space-y-4 sm:space-y-6 md:space-y-8">
        <HeroSection onStartListening={handleStartListening} />

        <div id="music-content" className="space-y-8">
          <div>
            <h2 className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Categories</h2>
            <ScrollableTabs 
              items={CATEGORIES} 
              selected={selectedCategory} 
              onSelect={setSelectedCategory} 
            />
          </div>

          {availableGenres.length > 1 && (
            <div>
              <h2 className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Genres</h2>
              <ImageCardsScroll 
                items={availableGenres} 
                selected={selectedGenre} 
                onSelect={setSelectedGenre}
                type="genre"
              />
            </div>
          )}

          {availableArtists.length > 1 && (
            <div>
              <h2 className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">Artists</h2>
              <ImageCardsScroll 
                items={availableArtists} 
                selected={selectedArtist} 
                onSelect={setSelectedArtist}
                type="artist"
              />
            </div>
          )}

          {/* Public Albums Section */}
          {publicAlbums && publicAlbums.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl sm:text-2xl font-bold">Featured Albums</h2>
                <Link to="/browse?tab=albums" className="text-sm font-semibold text-purple-600 dark:text-purple-400 hover:underline">
                  See All
                </Link>
              </div>
              <div className="tiles">
                {publicAlbums.slice(0, 5).map(album => (
                  <PlaylistCard key={album._id || album.id} playlist={album} isAlbum={true} />
                ))}
              </div>
            </div>
          )}

          {/* Public Playlists Section */}
          {publicPlaylists.length > 0 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-4">Featured Playlists</h2>
              <ScrollRow className="gap-4 lg:gap-5">
                  {publicPlaylists.map(playlist => (
                    <div key={playlist._id} className="w-44 sm:w-48 flex-shrink-0">
                      <PlaylistCard playlist={playlist} />
                    </div>
                  ))}
              </ScrollRow>
            </div>
          )}

          {/* Feed Section */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-4">Discover {selectedCategory !== 'all' ? selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) + 's' : 'Audios'}</h2>
            {songs.length > 0 ? (
              <div className="tiles">
                {songs.map((song, index) => (
                  <SongCard
                    key={song.id || song._id}
                    song={song}
                    playlist={songs}
                    index={index}
                    onAuthRequired={handleAuthRequired}
                  />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-gray-500">
                No items found for the selected filters.
              </div>
            )}
          </div>

          {/* Infinite Scroll Loader */}
          <div ref={lastElementRef} className="py-8 flex justify-center h-20">
            {loading && page > 1 && <PuffLoader color="#9333ea" size={40} />}
            {!hasMore && songs.length > 0 && (
              <p className="text-sm text-gray-500 font-medium text-center w-full">You've reached the end!</p>
            )}
          </div>
        </div>
      </div>

      <AuthenticationModals
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
        showAuthToast={showAuthToast}
      />
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </>
  )
}