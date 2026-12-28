import { useMusic } from '../../context/useMusic'
import { usePlaySong } from '../../hooks/usePlaySong'
import { idOf, isSame } from '../../utils/idOf'
import DataTable, { PlayCover, RowTitle } from '../common/DataTable'

export default function AlbumSongs({ name, songs }) {
  const { state } = useMusic()
  const playSong = usePlaySong()
  const isCurrent = (song) => isSame(state.currentSong, song)
  const play = (song) => playSong(song, songs)

  return (
    <DataTable
      label={`Songs of ${name}`}
      rows={songs}
      keyOf={idOf}
      isActive={isCurrent}
      onRowClick={play}
      columns={[
        { head: '#', width: 'w-14', cell: (song, index) => <span className="inline-block w-5 text-center">{index + 1}</span> },
        {
          head: 'Song', main: true,
          cell: (song) => (
            <RowTitle
              picture={<PlayCover song={song} isPlaying={isCurrent(song) && state.isPlaying} onPlay={() => play(song)} />}
              title={song.title}
              note={song.artist}
              active={isCurrent(song)}
            />
          ),
        },
        { head: 'Duration', right: true, width: 'w-28', cell: (song) => <span className="tabular-nums">{song.duration}</span> },
      ]}
    />
  )
}
