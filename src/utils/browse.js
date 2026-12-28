// The genres and artists to choose from on the home page
import { mediaUrl } from './media.js'

const PICTURES = 'https://res.cloudinary.com/dfaylabxu/image/upload'
const POP = `${PICTURES}/v1783607563/streamflow/genres/ebflgxx9ardxndymykwy.jpg`
const RAP = `${PICTURES}/v1783607565/streamflow/genres/buemb9st51niubfw1zvs.jpg`
const RNB = `${PICTURES}/v1783607566/streamflow/genres/yktlp8rtezj11lqqsxqc.jpg`
const ARTIST = `${PICTURES}/v1783607567/streamflow/genres/wpedlqoypuwvuhmuotao.jpg`
const GENRES = { 'hip-hop': RAP, rap: RAP, 'pop rap': RAP, 'r&b': RNB }

/** 'all' first, then by name. The chosen one stays on the list, also when a change elsewhere left it without songs. */
const choices = (names, chosen, first, imageOf) => {
  const listed = chosen === 'all' || names.some((item) => item.name === chosen) ? names : [...names, { name: chosen }]
  return [{ name: 'all', image: first }, ...listed.map((item) => ({ name: item.name, image: imageOf(item) })).sort((a, b) => a.name.localeCompare(b.name))]
}

/** names: [{ name }] from the server. Gives [{ name, image }]. */
export const genreChoices = (names, chosen) => choices(names, chosen, POP, ({ name }) => GENRES[name.toLowerCase()] || POP)

/** names: [{ name, image }]. An artist who uploaded a song has a picture of their own. */
export const artistChoices = (names, chosen) => choices(names, chosen, ARTIST, ({ image }) => mediaUrl(image) || ARTIST)
