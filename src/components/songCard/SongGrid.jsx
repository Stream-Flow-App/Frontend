import { idOf } from '../../utils/idOf'
import SongCard from './SongCard'

/** Songs as cards. The whole list becomes the queue; the other props go to every card. */
export default function SongGrid({ songs, ...card }) {
  return <div className="tiles">{songs.map((song) => <SongCard key={idOf(song)} song={song} playlist={songs} {...card} />)}</div>
}
