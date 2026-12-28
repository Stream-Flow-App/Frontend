/** "6 live · 1 pending · 2 rejected", without the ones there are none of. An edit under review leaves its album live. */
export const countByStatus = (items) => {
  const stateOf = (item) => (item.isLive || item.status === 'approved' ? 'live' : item.status === 'rejected' ? 'rejected' : 'pending')
  return ['live', 'pending', 'rejected']
    .map((state) => [items.filter((item) => stateOf(item) === state).length, state])
    .filter(([count]) => count)
    .map(([count, state]) => `${count} ${state}`)
    .join(' · ')
}

export const formatListenTime = (seconds) => {
  if (seconds < 60) return `${Math.floor(seconds)}s`
  const minutes = Math.floor(seconds / 60)
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}
