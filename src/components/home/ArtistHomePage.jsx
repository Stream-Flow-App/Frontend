import { smallImage, onCoverError } from "../../utils/smallImage"
import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import { Play, Music, Disc, Clock } from "lucide-react"
import { fetchMyUploads } from "../../utils/apiUtils.js"
import { fetchUserAlbums } from "../../utils/albumUtils.js"
import { countByStatus, formatListenTime } from "../../utils/artistStats"
import SongCard from "../songCard/SongCard.jsx"
import SongCardSkeleton from "../common/SongCardSkeleton.jsx"
import UploadModal from "../uploads/UploadModal"

const LATEST = 10

const Stat = ({ title, value, note, icon, color }) => {
  const Icon = icon
  return (
  <div className="panel p-4 sm:p-6">
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-sans text-sm text-gray-600 dark:text-gray-400 font-medium">{title}</h3>
      <div className={`p-2 rounded-lg ${color}`}><Icon className="w-5 h-5" /></div>
    </div>
    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    {note && <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{note}</p>}
  </div>
  )
}

export default function ArtistHomePage() {
  const { user } = useAuth()
  const [songs, setSongs] = useState(null)
  const [albums, setAlbums] = useState(null)
  const [error, setError] = useState(null)
  const [editingSong, setEditingSong] = useState(null)

  const load = useCallback(async () => {
    setError(null)
    // Without the albums the rest of the page still works
    fetchUserAlbums().then((d) => setAlbums(d.albums || []), () => setAlbums(null))
    try {
      setSongs((await fetchMyUploads()).songs.map((song) => ({ ...song, isUploaded: true })))
    } catch {
      setError('Failed to load your uploads')
    }
  }, [])

  useEffect(() => {
    load()
    window.addEventListener('songUploaded', load)
    return () => window.removeEventListener('songUploaded', load)
  }, [load])

  const sum = (field) => songs.reduce((total, song) => total + (song[field] || 0), 0)
  // Nothing is known yet, or it could not be loaded: that is not the same as zero
  const show = (list, value) => (list ? value() : '–')
  const topSongs = (songs || []).filter((s) => s.status === 'approved' && s.plays > 0).sort((a, b) => b.plays - a.plays).slice(0, 5)

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 p-6 sm:p-10 text-white">
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">
          Welcome back, {user?.name || user?.username || 'Artist'}!
        </h1>
        <p className="text-purple-100 max-w-2xl text-base sm:text-lg">
          See how your songs are doing and manage your uploads.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        <Stat title="Total Plays" value={show(songs, () => sum('plays').toLocaleString())} icon={Play} color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" />
        <Stat title="Listen Time" value={show(songs, () => formatListenTime(sum('totalListenSeconds')))} icon={Clock} color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" />
        <Stat title="Songs" value={show(songs, () => songs.length)} note={songs && countByStatus(songs)} icon={Music} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />
        <Stat title="Albums" value={show(albums, () => albums.length)} note={albums && countByStatus(albums)} icon={Disc} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
      </div>

      {/* Most Popular Songs Section */}
      {topSongs.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Most Popular Songs
            </h2>
          </div>
          <div className="panel overflow-hidden">
            <div className="divide-y divide-gray-200 dark:divide-white/10">
              {topSongs.map((song, index) => (
                <div key={song.id || song._id} className="p-4 flex items-center">
                  <div className="flex-shrink-0 text-gray-600 dark:text-gray-400 font-bold w-6 text-center mr-2">
                    {index + 1}
                  </div>
                  <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-700 shadow-sm mr-4">
                    <img src={smallImage(song.cover, 160)} alt={song.title} className="h-full w-full object-cover" onError={onCoverError} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {song.title}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {song.album || song.artist}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3 sm:space-x-6 flex-shrink-0">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Play className="w-4 h-4 mr-1 text-purple-500" />
                      {song.plays?.toLocaleString() || 0}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 min-w-[4rem] justify-end">
                      <Clock className="w-4 h-4 mr-1 text-orange-500" />
                      {formatListenTime(song.totalListenSeconds || 0)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Latest Uploads */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Latest Uploads</h2>
          {songs?.length > 0 && <Link to="/uploads" className="text-sm font-medium text-purple-600 dark:text-purple-400 hover:underline">See All</Link>}
        </div>

        {error && !songs ? (
          <div role="alert" className="panel text-center py-10">
            <p className="text-sm text-red-700 dark:text-red-400 mb-4">{error}</p>
            <button onClick={load} className="btn-primary">Try Again</button>
          </div>
        ) : !songs ? (
          <div className="tiles">
            {[...Array(5)].map((_, i) => <SongCardSkeleton key={i} />)}
          </div>
        ) : songs.length > 0 ? (
          <div className="tiles">
            {songs.slice(0, LATEST).map((song) => (
              <SongCard key={song.id} song={song} playlist={songs} onEditClick={setEditingSong} />
            ))}
          </div>
        ) : (
          <div className="panel text-center py-14 px-4">
            <Music className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No Uploads Yet</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Use "Upload Song" in the menu to share your first track.</p>
          </div>
        )}
      </div>

      {editingSong && <UploadModal editSong={editingSong} onClose={() => setEditingSong(null)} />}
    </div>
  )
}
