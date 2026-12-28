/** The id of a song, album, playlist or person. The server says `_id`, a signed-in user has `id`, and a list may hold only ids. */
export const idOf = (thing) => String(thing?._id ?? thing?.id ?? (typeof thing === 'string' ? thing : ''))

export const isSame = (one, other) => idOf(one) !== '' && idOf(one) === idOf(other)
