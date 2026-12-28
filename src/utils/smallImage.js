/**
 * Asks Cloudinary for a picture near the size it is shown at, in the best format the browser reads.
 * Any other address comes back unchanged.
 */
export const smallImage = (url, width) =>
  typeof url === 'string'
    ? url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`)
    : url

/** Shown when a song, album or playlist has no cover, or its cover does not load. */
export const NO_COVER = '/cover.svg'

export const onCoverError = (e) => {
  if (!e.currentTarget.src.endsWith(NO_COVER)) e.currentTarget.src = NO_COVER
}
