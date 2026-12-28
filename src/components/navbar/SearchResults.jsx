import { useNavigate } from 'react-router-dom'
import { ListMusic, Play } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { askToSignIn } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import PickRow from '../common/PickRow'
import { Avatar, RowCover, RowIcon } from '../common/Picture'
import { GroupLabel, Note } from '../common/Text'

const Group = ({ name, items, row }) => items.length > 0 && (
  <section className="mb-3 last:mb-0">
    <GroupLabel className="px-2 mb-1">{name}</GroupLabel>
    {items.map((item) => <PickRow key={idOf(item)} {...row(item)} />)}
  </section>
)

export default function SearchResults({ results, onChoose }) {
  const navigate = useNavigate()
  const { dispatch } = useMusic()
  const { isAuthenticated } = useAuth()

  const open = (address) => () => {
    navigate(address)
    onChoose()
  }
  const play = (song) => () => {
    if (!isAuthenticated) return askToSignIn()
    dispatch({ type: 'PLAY_NOW', payload: song })
    onChoose()
  }

  const { albums, users, songs, playlists } = results
  return (
    <div className="absolute top-full inset-x-0 mt-2 z-50 max-h-[70vh] overflow-y-auto p-3 panel !shadow-2xl">
      <Group name="Albums" items={albums} row={(album) => ({ title: album.name, picture: <RowCover of={album} />, onClick: open(`/album/${idOf(album)}`) })} />
      <Group name="Profiles" items={users} row={(person) => ({ title: person.name, note: `@${person.username}`, picture: <Avatar of={person} />, onClick: open(`/profile/${person.username}`) })} />
      <Group
        name="Songs"
        items={songs}
        row={(song) => ({
          title: song.title,
          note: song.artist,
          picture: <RowCover of={song} />,
          end: (
            <>
              <span className="text-xs tabular-nums text-gray-600 dark:text-gray-400">{song.duration}</span>
              <Play className="w-4 h-4 text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </>
          ),
          onClick: play(song),
        })}
      />
      <Group name="Playlists" items={playlists} row={(playlist) => ({ title: playlist.name, picture: <RowIcon icon={ListMusic} />, onClick: open(`/playlist/${idOf(playlist)}`) })} />
      {[albums, users, songs, playlists].every((found) => found.length === 0) && <Note className="px-2 py-4 text-center">Nothing found. Try another word.</Note>}
    </div>
  )
}
