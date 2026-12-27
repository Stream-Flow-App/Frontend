/**
 * Asks Cloudinary for a picture near the size it is shown at, in the best format the browser reads.
 * Any other address comes back unchanged.
 */
export const smallImage = (url, width) =>
  typeof url === 'string'
    ? url.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, `$1f_auto,q_auto,c_limit,w_${width}/`)
    : url
