import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useMusic } from '../../context/useMusic'
import { usePlaybackSync } from '../../hooks/usePlaybackSync'
import AudioPlayer from '../audioPlayer/AudioPlayer'
import OtherDevicePrompt from '../audioPlayer/OtherDevicePrompt'
import SignInDialog from '../authentication/SignInDialog'
import { PageLoader } from '../common/Loading'
import Toasts from '../common/Toasts'
import ErrorBoundary from '../errorBoundary/ErrorBoundary'
import PlaylistSelectionModal from '../modals/PlaylistSelectionModal'
import Navbar from '../navbar/Navbar'
import RightSidebar from '../sidebars/RightSidebar'
import Sidebar from '../sidebars/Sidebar'
import Footer from './Footer'

/** What stays around every page: the bars, the player and the pop-ups any page can call. */
export default function Layout() {
  const { state: { currentSong, songToAdd } } = useMusic()
  const { other, continueHere, keepThis } = usePlaybackSync()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isQueueOpen, setIsQueueOpen] = useState(false)

  return (
    <div className="app-height flex flex-col bg-gray-50 dark:bg-gray-900">
      <ErrorBoundary message="There was an issue with the navigation">
        <Navbar onMenuClick={() => setIsMenuOpen(!isMenuOpen)} />
      </ErrorBoundary>

      <div className="flex flex-1 min-h-0">
        <ErrorBoundary message="There was an issue with the side menu">
          <Sidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
        </ErrorBoundary>

        <div className="relative flex-1 min-w-0 flex">
          <main className={`flex-1 min-w-0 overflow-y-auto flex flex-col ${currentSong ? `pb-40 sm:pb-28 short:pb-20 ${isQueueOpen ? 'lg:pb-40 2xl:pb-28' : ''}` : ''}`}>
            <div className="p-3 sm:p-4 lg:p-6 min-h-full shrink-0">
              <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
            </div>
            <Footer />
          </main>

          {/* Under the page only, never over the panels beside it */}
          {currentSong && (
            <div className="player-room absolute inset-x-2 bottom-2 sm:inset-x-4 sm:bottom-4 lg:inset-x-6 short:bottom-1 z-[55]">
              <ErrorBoundary message="There was an issue with the audio player">
                {other && <OtherDevicePrompt song={other} onContinue={continueHere} onKeep={keepThis} />}
                <AudioPlayer isQueueOpen={isQueueOpen} onToggleQueue={() => setIsQueueOpen(!isQueueOpen)} />
              </ErrorBoundary>
            </div>
          )}
        </div>

        {currentSong && (
          <ErrorBoundary message="There was an issue with the queue">
            <RightSidebar song={currentSong} isOpen={isQueueOpen} onClose={() => setIsQueueOpen(false)} />
          </ErrorBoundary>
        )}
      </div>

      {songToAdd && <PlaylistSelectionModal song={songToAdd} />}
      <SignInDialog />
      <Toasts />
    </div>
  )
}
