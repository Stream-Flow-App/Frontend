export const isBanned = ({ bannedUntil }) => Boolean(bannedUntil) && new Date(bannedUntil) > new Date()
export const isSuspended = (user) => user.isActive === false || isBanned(user)

/** A moderator manages listeners and artists. Nobody bans an admin or themself. */
export const mayBan = (me, user) =>
  user.role !== 'admin' && user.username !== me.username && !(me.role === 'moderator' && user.role === 'moderator')

export const describeSuspension = (user) => {
  if (!isBanned(user)) return 'This account is deactivated.'
  return user.isActive ? `Currently banned until: ${new Date(user.bannedUntil).toLocaleString()}` : 'Currently banned forever.'
}
