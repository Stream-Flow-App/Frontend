// News that parts of the page tell each other without knowing one another. Listen with hooks/useWindowEvent.
export const SIGN_IN_ASKED = 'auth:required'
export const SIGNED_OUT = 'auth:logout'
export const LIBRARY_CHANGED = 'songUploaded'

const tell = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }))

/** Opens the sign-in pop-up, from anywhere. */
export const askToSignIn = (mode = 'signin') => tell(SIGN_IN_ASKED, mode)

export const tellSignedOut = () => tell(SIGNED_OUT)

/** One of my songs or albums was added, changed or deleted. */
export const tellLibraryChanged = () => tell(LIBRARY_CHANGED)
