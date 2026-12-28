// The genres and artists to choose from on the home page, taken from the songs themselves
import { mediaUrl } from './media'
import { titleCase } from './text'

const PICTURES = 'https://res.cloudinary.com/dfaylabxu/image/upload'
const POP = `${PICTURES}/v1783607563/streamflow/genres/ebflgxx9ardxndymykwy.jpg`
const RAP = `${PICTURES}/v1783607565/streamflow/genres/buemb9st51niubfw1zvs.jpg`
const RNB = `${PICTURES}/v1783607566/streamflow/genres/yktlp8rtezj11lqqsxqc.jpg`
const ARTIST = `${PICTURES}/v1783607567/streamflow/genres/wpedlqoypuwvuhmuotao.jpg`
const GENRES = { 'hip-hop': RAP, rap: RAP, 'pop rap': RAP, 'r&b': RNB }

const byName = (a, b) => a.name.localeCompare(b.name)

/** [{ name, image }], with 'all' first */
export const genresOf = (songs) => {
  const names = [...new Set(songs.map((song) => titleCase(song.genre?.toLowerCase())).filter(Boolean))]
  return [{ name: 'all', image: POP }, ...names.map((name) => ({ name, image: GENRES[name.toLowerCase()] || POP })).sort(byName)]
}

/** The same for artists. An artist who uploaded a song has a picture of their own. */
export const artistsOf = (songs) => {
  const pictures = new Map()
  for (const song of songs) {
    const own = mediaUrl(song.uploadedBy?.profileImg)
    for (const name of song.artist.split(',').map(titleCase)) {
      if (name && name !== 'Unknown Artist') pictures.set(name, pictures.get(name) || own)
    }
  }
  return [{ name: 'all', image: ARTIST }, ...[...pictures].map(([name, own]) => ({ name, image: own || ARTIST })).sort(byName)]
}
