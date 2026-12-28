const TEXTS = {
  create_user: 'created the account of',
  edit_user: 'edited the account of',
  deactivate_user: 'deactivated',
  ban_user: 'banned',
  unban_user: 'lifted the ban of',
  change_role: 'changed the role of',
  approve_application: 'approved the artist application of',
  reject_application: 'rejected the artist application of',
  approve_song: 'approved the song',
  reject_song: 'rejected the song',
  reopen_song: 'sent back to review the song',
  edit_song: 'edited the song',
  delete_song: 'deleted the song',
  approve_album: 'approved the album',
  reject_album: 'rejected the album',
  edit_album: 'edited the album',
  edit_playlist: 'edited the playlist',
};

const lengthOf = (hours) => {
  if (hours === 'forever') return 'forever';
  const [n, unit] = hours % 24 ? [hours, 'hour'] : [hours / 24, 'day'];
  return `for ${n} ${unit}${n === 1 ? '' : 's'}`;
};

/** One line of the activity list: who did what to whom, and the details. */
export const describeAction = ({ staff, action, targetName, details = {} }) => {
  const extra = [];
  if (details.hours) extra.push(lengthOf(details.hours));
  if (details.from) extra.push(`from ${details.from} to ${details.to}`);
  else if (details.role) extra.push(`as ${details.role}`);
  if (details.changed?.length) extra.push(`changed: ${details.changed.join(', ')}`);
  if (details.edit) extra.push('an edit of a public album');
  return {
    who: staff || 'A deleted account',
    did: TEXTS[action] || action.replace(/_/g, ' '),
    target: targetName,
    extra: extra.join(', '),
    reason: details.reason || '',
  };
};
