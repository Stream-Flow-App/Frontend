import React, { useState, useEffect, Suspense } from "react"
import { Link, Outlet } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { useMusic } from "../../context/MusicContext"
import Sidebar from "../sidebars/Sidebar"
import ArtistSidebar from "../sidebars/ArtistSidebar"
import Navbar from "../navbar/Navbar"
import RightSidebar from "../sidebars/RightSidebar"
import AudioPlayer from '../audioPlayer/AudioPlayer'
import MusicErrorBoundary from '../errorBoundary/MusicErrorBoundary'
import { AudioPlayerSkeleton } from '../loading/LoadingStates'
import PlaylistSelectionModal from '../modals/PlaylistSelectionModal'
import OtherDevicePrompt from '../audioPlayer/OtherDevicePrompt'
import { usePlaybackSync } from '../../hooks/usePlaybackSync'

export default function Layout() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const { state, fetchPlaylists, fetchFavorites } = useMusic()
  const { other, continueHere, keepThis } = usePlaybackSync()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false)

  // Check if there's a current song to determine if audio player should be shown
  const hasCurrentSong = !!state.currentSong
  const isAudioLoading = hasCurrentSong && state.isSkipping

  // Fetch initial user data (Playlists and Favorites)
  useEffect(() => {
    if (isAuthenticated) {
      if (state.playlists.length === 0) {
        fetchPlaylists?.();
      }
      if (state.favorites.length === 0) {
        fetchFavorites?.();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  const toggleRightSidebar = () => {
    setIsRightSidebarOpen(!isRightSidebarOpen)
  }

  return (
    <div className="app-height flex flex-col bg-gray-50 dark:bg-gray-900">
      <MusicErrorBoundary 
        fallbackMessage="There was an issue with the navigation"
        onReset={() => {
          setIsSidebarOpen(false)
          setIsRightSidebarOpen(false)
        }}
      >
        <Navbar 
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          isAuthenticated={isAuthenticated}
          authLoading={authLoading}
        />
      </MusicErrorBoundary>

      <div className="flex flex-1 overflow-hidden">
        <MusicErrorBoundary fallbackMessage="There was an issue with the sidebar">
          {user?.role === 'artist' ? (
            <ArtistSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          ) : (
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          )}
        </MusicErrorBoundary>
        
        {/* Main content with padding bottom when audio player is visible */}
        <main className={`flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 flex flex-col ${
          hasCurrentSong ? 'pb-40 sm:pb-28 short:pb-20' : ''
        }`}>
          <div className="p-3 sm:p-4 lg:p-6 min-h-full shrink-0">
            <MusicErrorBoundary 
              fallbackMessage="There was an issue loading this page"
              onReset={() => {}}
            >
              <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><Outlet context={{ 
                isAuthenticated, 
                authLoading 
              }} /></Suspense>
            </MusicErrorBoundary>
          </div>
          
          {/* Small Footer */}
          <footer className="w-full py-4 px-6 text-center text-xs text-gray-600 dark:text-gray-400 mt-auto border-t border-gray-200 dark:border-white/10">
            <nav className="flex justify-center gap-5 mb-2 font-medium">
              <Link to="/about" className="inline-flex items-center min-h-[40px] hover:underline">About</Link>
              <Link to="/privacy" className="inline-flex items-center min-h-[40px] hover:underline">Privacy</Link>
              <Link to="/support" className="inline-flex items-center min-h-[40px] hover:underline">Support</Link>
            </nav>
            <p className="flex items-center justify-center gap-1 flex-wrap">
              &copy; {new Date().getFullYear()} StreamFlow. Built by
              <a href="https://github.com/Zack-River" target="_blank" rel="noreferrer" className="text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-400 font-medium transition-colors">
                Zack River
              </a>
              &amp;
              <a href="https://github.com/ziad328" target="_blank" rel="noreferrer" className="text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-400 font-medium transition-colors">
                Ziad Seleem
              </a>
            </p>
            <p className="mt-1">
              Ideas or bugs?{' '}
              <a href="https://github.com/Stream-Flow-App" target="_blank" rel="noreferrer" className="hover:text-gray-700 dark:hover:text-gray-300 underline transition-colors">
                Visit the StreamFlow Org
              </a>.
            </p>
          </footer>
        </main> 
        
        {/* Right sidebar only shown on larger screens by default */}
        <div className="hidden lg:block">
          <MusicErrorBoundary fallbackMessage="There was an issue with the queue">
            <RightSidebar isOpen={isRightSidebarOpen} onClose={() => setIsRightSidebarOpen(false)} />
          </MusicErrorBoundary>
        </div>
        
        {/* Right sidebar as overlay on smaller screens */}
        <div className="lg:hidden">
          {isRightSidebarOpen && (
            <MusicErrorBoundary fallbackMessage="There was an issue with the queue">
              <RightSidebar isOpen={isRightSidebarOpen} onClose={() => setIsRightSidebarOpen(false)} />
            </MusicErrorBoundary>
          )}
        </div>
      </div>
      
      {/* Fixed Audio Player - positioned to hover at viewport bottom */}
      {hasCurrentSong && (
        <div className="fixed bottom-2 left-2 right-2 sm:bottom-4 sm:left-4 sm:right-4 short:bottom-1 z-50 transition-all duration-300">
          <MusicErrorBoundary 
            fallbackMessage="There was an issue with the audio player"
            onReset={() => {
              // Reset audio player state if needed
              window.location.reload()
            }}
          >
            {other && <OtherDevicePrompt song={other} onContinue={continueHere} onKeep={keepThis} />}
            {isAudioLoading ? (
              <AudioPlayerSkeleton />
            ) : (
              <AudioPlayer 
                onToggleRightSidebar={toggleRightSidebar} 
                isRightSidebarOpen={isRightSidebarOpen} 
              />
            )}
          </MusicErrorBoundary>
        </div>
      )}

      {/* Modals */}
      <PlaylistSelectionModal />
    </div>
  )
}